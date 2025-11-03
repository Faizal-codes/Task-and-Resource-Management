using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Middleware.Attributes;
using TaskResourceApi.Models;
using TaskResourceApi.Services;

namespace TaskResourceApi.Controllers;

[Route("api/users")]
[ApiController]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IAuthService _authService;

    public UsersController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpGet]
    [RoleAuthorize(["Admin", "Manager"])]
    public async System.Threading.Tasks.Task<IActionResult> GetUsers()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        if (role != UserRole.Admin && role != UserRole.Manager) return Forbid();
        
        var allUsers = await _authService.GetAllUsersAsync();
        return Ok(allUsers);
    }

    [HttpGet("employees")]
    [RoleAuthorize(["Admin","Manager"])]
    public async System.Threading.Tasks.Task<IActionResult> GetEmployees()
    {
        var allUsers = await _authService.GetAllUsersAsync();
        var employeesList = allUsers.Where(u => u.Role == UserRole.Employee);
        return Ok(employeesList);

        var users = await _authService.GetAllUsersAsync();
        return Ok(users.Select(u => new UserResponseDto
        {
            Id = u.Id,
            Name = u.Name,
            Email = u.Email,
            Role = u.Role.ToString()
        }));
    }

    [HttpGet("{id}")]
    [RoleAuthorize("Admin")]
    public async System.Threading.Tasks.Task<IActionResult> GetUser(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        if (role != UserRole.Admin) throw new Exception("Unauthorized");

        var user = await _authService.GetUserByIdAsync(id);
        if (user == null) return NotFound();
        return Ok(new UserResponseDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString()
        });
    }

    [HttpPost]
    [RoleAuthorize("Admin")]
    public async System.Threading.Tasks.Task<IActionResult> CreateUser([FromBody] UserRegisterDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        if (role != UserRole.Admin) throw new Exception("Unauthorized");

        var response = await _authService.RegisterAsync(dto);
        return CreatedAtAction(nameof(GetUser), new { id = response.Id }, response);
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("Admin")]
    public async System.Threading.Tasks.Task<IActionResult> DeleteUser(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        if (role != UserRole.Admin) throw new Exception("Unauthorized");

        await _authService.DeleteUserAsync(id);
        return NoContent();
    }

    [HttpGet("me")]
    [RoleAuthorize(["Manager", "Employee"])]
    public async System.Threading.Tasks.Task<IActionResult> GetMe()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var user = await _authService.GetCurrentUserAsync(userId);
        return Ok(user);
    }

    [HttpPut("me")]
    [RoleAuthorize(["Manager", "Employee"])]
    public async System.Threading.Tasks.Task<IActionResult> UpdateMe([FromBody] UserUpdateDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var updatedUser = await _authService.UpdateUserAsync(userId, dto);
        return Ok(updatedUser);
    }
}