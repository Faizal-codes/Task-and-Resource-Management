using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware.Attributes;
using TaskResourceApi.Models;
using TaskResourceApi.Services;

namespace TaskResourceApi.Controllers;

[Route("api/task-ratings")]
[ApiController]
[Authorize]
public class TaskRatingsController : ControllerBase
{
    private readonly ITaskRatingService _taskRatingService;

    public TaskRatingsController(ITaskRatingService taskRatingService)
    {
        _taskRatingService = taskRatingService;
    }

    [HttpGet("completed-tasks")]
    [RoleAuthorize("Manager")]
    public async Task<IActionResult> GetCompletedTasksForRating()
    {
        var managerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var tasks = await _taskRatingService.GetCompletedTasksForRatingAsync(managerId);
        return Ok(tasks);
    }

    [HttpPost]
    [RoleAuthorize("Manager")]
    public async Task<IActionResult> CreateTaskRating([FromBody] CreateTaskRatingDto dto)
    {
        var managerId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var rating = await _taskRatingService.CreateTaskRatingAsync(dto, managerId);
        return CreatedAtAction(nameof(GetTaskRating), new { id = rating.Id }, rating);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetTaskRating(int id)
    {
        // Implementation for getting a specific rating
        return Ok();
    }

    [HttpGet("employee/{employeeId}")]
    public async Task<IActionResult> GetEmployeeRatings(int employeeId)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);

        // Only allow employees to see their own ratings, or admins/managers to see any
        if (role == UserRole.Employee && userId != employeeId)
            return Forbid();

        var ratings = await _taskRatingService.GetEmployeeRatingsAsync(employeeId);
        return Ok(ratings);
    }

    [HttpGet("employee/{employeeId}/average")]
    public async Task<IActionResult> GetEmployeeAverageRating(int employeeId)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);

        // Only allow employees to see their own ratings, or admins/managers to see any
        if (role == UserRole.Employee && userId != employeeId)
            return Forbid();

        var averageRating = await _taskRatingService.GetEmployeeAverageRatingAsync(employeeId);
        return Ok(new { EmployeeId = employeeId, AverageRating = averageRating });
    }

    [HttpGet("all-employees")]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> GetAllEmployeeRatings()
    {
        var ratings = await _taskRatingService.GetAllEmployeeRatingsAsync();
        return Ok(ratings);
    }

    [HttpGet("company-summary")]
    [RoleAuthorize("Admin")]
    public async Task<IActionResult> GetCompanyRatingSummary()
    {
        var summary = await _taskRatingService.GetCompanyRatingSummaryAsync();
        return Ok(summary);
    }
}
