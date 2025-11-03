using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Logging;

namespace TaskResourceApi.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;

    public AuthService(AppDbContext context, IConfiguration configuration, ILogger<AuthService> logger)
    {
        _context = context;
        _configuration = configuration;
        _logger = logger;
    }

    public async System.Threading.Tasks.Task<UserResponseDto> LoginAsync(UserLoginDto loginDto)
    {
        _logger.LogInformation("Attempting login for email: {Email}", loginDto.Email);
        var user = await _context.Users.SingleOrDefaultAsync(u => u.Email == loginDto.Email);
        if (user == null)
        {
            _logger.LogWarning("User not found for email: {Email}", loginDto.Email);
            throw new Exception("Invalid credentials");
        }

        if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
        {
            _logger.LogWarning("Invalid password for user: {Email}", loginDto.Email);
            throw new Exception("Invalid credentials");
        }

        _logger.LogInformation("Login successful for user: {Email}", loginDto.Email);
        var token = GenerateJwtToken(user);
        return new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Token = token,
            Skills = user.Skills,
            WorkExperience = user.WorkExperience
        };
    }

    public async System.Threading.Tasks.Task<UserResponseDto> RegisterAsync(UserRegisterDto registerDto)
    {
        if (_context.Users.Any(u => u.Email == registerDto.Email))
            throw new Exception("Email already exists");

        if (!Enum.TryParse<UserRole>(registerDto.Role, true, out var role))
            throw new Exception("Invalid role");

        var user = new User
        {
            Name = registerDto.Name,
            Email = registerDto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
            Role = role,
            CreatedAt = DateTime.UtcNow,
            Skills = string.IsNullOrWhiteSpace(registerDto.Skills) ? null : registerDto.Skills,
            WorkExperience = registerDto.WorkExperience
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Send welcome email if SMTP is configured (non-blocking)
        try
        {
            var smtpHost = _configuration["Smtp:Host"];
            if (!string.IsNullOrWhiteSpace(smtpHost))
            {
                _logger.LogInformation("SMTP configured, attempting to send registration email to {Email}", user.Email);

                var smtpPort = int.TryParse(_configuration["Smtp:Port"], out var sp) ? sp : 587;
                var smtpUser = _configuration["Smtp:User"];
                var smtpPass = _configuration["Smtp:Pass"];
                var from = _configuration["Smtp:From"] ?? "no-reply@example.com";
                var frontend = _configuration["Frontend:Url"] ?? "http://localhost:5173/login";

                var subject = "Your account has been created";
                var body = $"Hello {user.Name},\n\nYour account has been created with the following details:\nEmail: {user.Email}\nPassword: {registerDto.Password}\nRole: {user.Role}\nPlease login here: {frontend}\n\nRegards,\nTeam";

                using var client = new System.Net.Mail.SmtpClient(smtpHost, smtpPort)
                {
                    DeliveryMethod = System.Net.Mail.SmtpDeliveryMethod.Network,
                    UseDefaultCredentials = false,
                    EnableSsl = true, // Explicitly enable TLS for Gmail
                    Timeout = 10000
                };

                if (!string.IsNullOrWhiteSpace(smtpUser))
                {
                    client.Credentials = new System.Net.NetworkCredential(smtpUser, smtpPass);
                }

                var msg = new System.Net.Mail.MailMessage(from, user.Email, subject, body);
                await client.SendMailAsync(msg);
                _logger.LogInformation("Registration email sent to {Email}", user.Email);
            }
            else
            {
                _logger.LogInformation("SMTP not configured, skipping registration email for {Email}", user.Email);
            }
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to send registration email to {Email}", registerDto.Email);
            // Don't fail registration if email sending fails
        }

        return new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Skills = user.Skills,
            WorkExperience = user.WorkExperience
        };
    }

    public async System.Threading.Tasks.Task<UserResponseDto> GetUserByIdAsync(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) throw new Exception("User not found");
        return new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Skills = user.Skills,
            WorkExperience = user.WorkExperience
        };
    }

    public async System.Threading.Tasks.Task<IEnumerable<User>> GetAllUsersAsync()
    {
        return await _context.Users.ToListAsync();
    }

    public async System.Threading.Tasks.Task DeleteUserAsync(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) throw new Exception("User not found");
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
    }

    public async System.Threading.Tasks.Task<UserResponseDto> GetCurrentUserAsync(int userId)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) throw new Exception("User not found");
        return new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Skills = user.Skills,
            WorkExperience = user.WorkExperience
        };
    }

    public async System.Threading.Tasks.Task<UserResponseDto> UpdateUserAsync(int userId, UserUpdateDto dto)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null)
            throw new Exception("User not found");

        if (dto.Email != null && dto.Email != user.Email && await _context.Users.AnyAsync(u => u.Email == dto.Email))
            throw new Exception("Email already exists");

        if (dto.Name != null) user.Name = dto.Name;
        if (dto.Email != null) user.Email = dto.Email;
        if (dto.Skills != null) user.Skills = dto.Skills;
        if (dto.WorkExperience.HasValue) user.WorkExperience = dto.WorkExperience.Value;

        await _context.SaveChangesAsync();

        return new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Skills = user.Skills,
            WorkExperience = user.WorkExperience
        };
    }

    private string GenerateJwtToken(User user)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.Now.AddDays(2),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}