using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware.Attributes; // Ensure this is present
using TaskResourceApi.Models;
using TaskResourceApi.Services;

namespace TaskResourceApi.Controllers;

[Route("api/auth")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    [RoleAuthorize("Admin")]
    public async System.Threading.Tasks.Task<IActionResult> Register([FromBody] UserRegisterDto registerDto)
    {
        try
        {
            var user = await _authService.RegisterAsync(registerDto);
            return Ok(user);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("login")]
    public async System.Threading.Tasks.Task<IActionResult> Login([FromBody] UserLoginDto loginDto)
    {
        try
        {
            var userResponse = await _authService.LoginAsync(loginDto);
            return Ok(new { token = userResponse.Token, role = userResponse.Role });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("me")]
    [Authorize]
    public async System.Threading.Tasks.Task<IActionResult> GetCurrentUser()
    {
        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
            var user = await _authService.GetCurrentUserAsync(userId);
            return Ok(user);
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}