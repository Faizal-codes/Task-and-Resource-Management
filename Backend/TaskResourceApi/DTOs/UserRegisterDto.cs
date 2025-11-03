namespace TaskResourceApi.DTOs;

public class UserRegisterDto
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty; // "Admin", "Manager", "Employee", or "Client"
    public string? Skills { get; set; }
    public int? WorkExperience { get; set; }
}