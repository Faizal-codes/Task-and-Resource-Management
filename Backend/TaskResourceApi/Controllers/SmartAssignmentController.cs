using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware.Attributes;
using TaskResourceApi.Models;
using TaskResourceApi.Services;

namespace TaskResourceApi.Controllers;

[Route("api/smart-assignment")]
[ApiController]
[Authorize]
public class SmartAssignmentController : ControllerBase
{
    private readonly ILLMService _llmService;
    private readonly AppDbContext _context;

    public SmartAssignmentController(ILLMService llmService, AppDbContext context)
    {
        _llmService = llmService;
        _context = context;
    }

    [HttpPost("recommend-manager")]
    [RoleAuthorize("Admin")]
    public async Task<IActionResult> RecommendManager([FromBody] SmartAssignmentRequestDto request)
    {
        try
        {
            // Validate request
            if (string.IsNullOrWhiteSpace(request.ProjectTitle) || string.IsNullOrWhiteSpace(request.ProjectDescription))
            {
                return BadRequest("Project title and description are required for smart assignment");
            }

            // Get all managers with their skills and experience
            var managers = await _context.Users
                .Where(u => u.Role == UserRole.Manager)
                .Select(u => new ManagerDto
                {
                    Id = u.Id,
                    Name = u.Name,
                    Skills = u.Skills,
                    WorkExperience = u.WorkExperience
                })
                .ToListAsync();

            if (!managers.Any())
            {
                return BadRequest("No managers available for assignment");
            }

            request.Managers = managers;

            // Get recommendation from LLM
            var recommendation = await _llmService.GetSmartManagerAssignmentAsync(request);

            return Ok(recommendation);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Error getting smart assignment: {ex.Message}");
        }
    }


    [HttpPost("recommend-employee")]
    [RoleAuthorize("Manager")]
    public async Task<IActionResult> RecommendEmployee([FromBody] SmartAssignmentRequestDto request)
    {
        try
        {
            // Validate request
            if (string.IsNullOrWhiteSpace(request.ProjectTitle) || string.IsNullOrWhiteSpace(request.ProjectDescription))
            {
                return BadRequest("Task title and description are required for smart assignment");
            }

            // Get all employees with their skills and experience
            var employees = await _context.Users
                .Where(u => u.Role == UserRole.Employee)
                .Select(u => new ManagerDto
                {
                    Id = u.Id,
                    Name = u.Name,
                    Skills = u.Skills,
                    WorkExperience = u.WorkExperience
                })
                .ToListAsync();

            if (!employees.Any())
            {
                return BadRequest("No employees available for assignment");
            }

            request.Managers = employees;

            // Get recommendation from LLM
            var recommendation = await _llmService.GetSmartManagerAssignmentAsync(request);

            return Ok(recommendation);
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Error getting smart assignment: {ex.Message}");
        }
    }
}
