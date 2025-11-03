namespace TaskResourceApi.DTOs;

public class UserUpdateDto
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Skills { get; set; } // Comma-separated skills
    public int? WorkExperience { get; set; } // Years of experience
}