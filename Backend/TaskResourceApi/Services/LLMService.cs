using System.Text;
using System.Text.Json;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface ILLMService
{
    Task<SmartAssignmentResponseDto> GetSmartManagerAssignmentAsync(SmartAssignmentRequestDto request, string role = "manager");
}

public class LLMService : ILLMService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<LLMService> _logger;

    public LLMService(HttpClient httpClient, IConfiguration configuration, ILogger<LLMService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<SmartAssignmentResponseDto> GetSmartManagerAssignmentAsync(SmartAssignmentRequestDto request, string role = "manager")
    {
        try
        {
            var apiKey = _configuration["Gemini:ApiKey"];
            var apiUrl = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={apiKey}";

            var prompt = BuildPrompt(request, role);
            
            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = prompt
                            }
                        }
                    }
                },
                generationConfig = new
                {
                    temperature = 0.1,
                    topK = 1,
                    topP = 1,
                    maxOutputTokens = 1024
                }
            };

            var json = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            _logger.LogInformation("Sending request to Gemini API for {Role} assignment, project: {ProjectTitle}", role, request.ProjectTitle);

            var response = await _httpClient.PostAsync(apiUrl, content);
            
            if (!response.IsSuccessStatusCode)
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                _logger.LogError("Gemini API error: {StatusCode} - {Content}", response.StatusCode, errorContent);
                throw new Exception($"LLM service error: {response.StatusCode}");
            }

            var responseContent = await response.Content.ReadAsStringAsync();
            var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(responseContent);

            if (geminiResponse?.candidates == null || !geminiResponse.candidates.Any())
            {
                throw new Exception("No response from LLM service");
            }

            var generatedText = geminiResponse.candidates[0].content.parts[0].text;
            _logger.LogInformation("Received response from Gemini API: {Response}", generatedText);

            return ParseResponse(generatedText, request.Managers);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error calling Gemini API");
            throw new Exception($"Failed to get smart assignment: {ex.Message}");
        }
    }

private string BuildPrompt(SmartAssignmentRequestDto request, string role)
{
    var roleName = role == "manager" ? "Manager" : "Employee";
    var entityName = role == "manager" ? "project" : "task";
    var managersInfo = string.Join("\n", request.Managers.Select(m => 
        $"- {m.Name} (ID: {m.Id}): Skills: {m.Skills ?? "Not specified"}, Experience: {m.WorkExperience ?? 0} years"));

    return $@"You are an expert {roleName.ToLower()} assignment system. Based on the {entityName} details and available {roleName.ToLower()}s, recommend the best {roleName.ToLower()} for this {entityName}. You MUST select one {roleName.ToLower()} from the provided list, choosing the one with the best fit based on skills and experience, even if the fit is not perfect. Do NOT return 'None' or indicate that no suitable {roleName.ToLower()} was found.

{entityName.ToUpper()} DETAILS:
Title: {request.ProjectTitle}
Description: {request.ProjectDescription}

AVAILABLE {roleName.ToUpper()}S:
{managersInfo}

Please analyze the {entityName} requirements and {roleName.ToLower()} skills/experience to recommend the best fit. Consider:
1. Technical skills alignment
2. Experience level appropriateness
3. {entityName} complexity vs {roleName.ToLower()} capability

RESPONSE FORMAT (EXACTLY as shown, with a valid ID and name from the provided list):
RECOMMENDED_MANAGER_ID: [employee_id]
RECOMMENDED_MANAGER_NAME: [employee_name]
REASONING: [brief explanation of why this {roleName.ToLower()} is the best fit]

Ensure the response strictly follows this format and includes a valid {roleName.ToLower()} selection.";
}
    private SmartAssignmentResponseDto ParseResponse(string response, List<ManagerDto> managers)
    {
        try
        {
            var lines = response.Split('\n', StringSplitOptions.RemoveEmptyEntries);
            var managerIdLine = lines.FirstOrDefault(l => l.StartsWith("RECOMMENDED_MANAGER_ID:"));
            var managerNameLine = lines.FirstOrDefault(l => l.StartsWith("RECOMMENDED_MANAGER_NAME:"));
            var reasoningLine = lines.FirstOrDefault(l => l.StartsWith("REASONING:"));

            if (managerIdLine == null || managerNameLine == null || reasoningLine == null)
            {
                throw new Exception("Invalid response format from LLM");
            }

            var managerIdStr = managerIdLine.Split(':')[1].Trim();
            var managerName = managerNameLine.Split(':')[1].Trim();
            var reasoning = reasoningLine.Split(':')[1].Trim();

            if (!int.TryParse(managerIdStr, out var managerId))
            {
                throw new Exception("Invalid manager ID in response");
            }

            var recommendedManager = managers.FirstOrDefault(m => m.Id == managerId);

            return new SmartAssignmentResponseDto
            {
                RecommendedManagerId = managerId,
                RecommendedManagerName = managerName,
                Reasoning = reasoning,
                Manager = recommendedManager
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error parsing LLM response: {Response}", response);
            throw new Exception($"Failed to parse LLM response: {ex.Message}");
        }
    }
}

// DTOs for LLM service
public class SmartAssignmentRequestDto
{
    public string ProjectTitle { get; set; } = string.Empty;
    public string ProjectDescription { get; set; } = string.Empty;
    public List<ManagerDto> Managers { get; set; } = new List<ManagerDto>();
}

public class SmartAssignmentResponseDto
{
    public int RecommendedManagerId { get; set; }
    public string RecommendedManagerName { get; set; } = string.Empty;
    public string Reasoning { get; set; } = string.Empty;
    public ManagerDto? Manager { get; set; }
}

public class ManagerDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Skills { get; set; }
    public int? WorkExperience { get; set; }
}

// Gemini API response models
public class GeminiResponse
{
    public Candidate[] candidates { get; set; } = Array.Empty<Candidate>();
}

public class Candidate
{
    public Content content { get; set; } = new Content();
}

public class Content
{
    public Part[] parts { get; set; } = Array.Empty<Part>();
}

public class Part
{
    public string text { get; set; } = string.Empty;
}