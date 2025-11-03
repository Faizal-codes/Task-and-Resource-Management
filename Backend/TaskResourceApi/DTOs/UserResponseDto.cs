namespace TaskResourceApi.DTOs;

public class UserResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty; // Added Token property
    public string? Skills { get; set; }
    public int? WorkExperience { get; set; }
}