namespace TaskResourceApi.Models;

public enum UserRole
{
    Admin,
    Manager,
    Employee,
    Client
}

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? Skills { get; set; } // Comma-separated skills
    public int? WorkExperience { get; set; } // Years of experience
}