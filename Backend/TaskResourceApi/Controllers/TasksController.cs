using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Models;
using TaskResourceApi.Services;
using TaskResourceApi.Middleware.Attributes;

namespace TaskResourceApi.Controllers;

[Route("api/tasks")]
[ApiController]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    private readonly IAuthService _authService;

    public TasksController(ITaskService taskService, IAuthService authService)
    {
        _taskService = taskService;
        _authService = authService;
    }

    [HttpGet]
    public async System.Threading.Tasks.Task<IActionResult> GetTasks([FromQuery] int? projectId = null)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var tasks = await _taskService.GetTasksAsync(userId, role, projectId);

        // Enrich tasks with assignee names
        var tasksWithNames = new List<object>();
        foreach (var task in tasks)
        {
            var assigneeName = task.AssigneeId.HasValue ? (await _authService.GetUserByIdAsync(task.AssigneeId.Value))?.Name : null;
            tasksWithNames.Add(new
            {
                task.Id,
                task.Title,
                task.Description,
                task.DueDate,
                task.Priority,
                task.Status,
                task.ProjectId,
                AssigneeId = task.AssigneeId,
                AssigneeName = assigneeName,
                ResourceNames = task.ResourceNames
            });
        }

        return Ok(tasksWithNames);
    }

    [HttpGet("{id}")]
    public async System.Threading.Tasks.Task<IActionResult> GetTask(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var task = await _taskService.GetTaskByIdAsync(id, userId, role);
        
        // Enrich task with assignee name
        var enrichedTask = new
        {
            task.Id,
            task.Title,
            task.Description,
            task.DueDate,
            task.Priority,
            task.Status,
            task.ProjectId,
            AssigneeId = task.AssigneeId,
            AssigneeName = task.AssigneeId.HasValue ? (await _authService.GetUserByIdAsync(task.AssigneeId.Value))?.Name : null
        };

        return Ok(enrichedTask);
    }

    [HttpPost]
    [RoleAuthorize("Manager")]
    public async System.Threading.Tasks.Task<IActionResult> CreateTask([FromBody] CreateTaskDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var task = await _taskService.CreateTaskAsync(dto, userId);
        return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
    }

    [HttpPut("{id}")]
    [RoleAuthorize("Manager", "Employee")]
    public async System.Threading.Tasks.Task<IActionResult> UpdateTask(int id, [FromBody] TaskDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var updatedTask = await _taskService.UpdateTaskAsync(id, dto, userId, role);
        return Ok(updatedTask);
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("Manager")]
    public async System.Threading.Tasks.Task<IActionResult> DeleteTask(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        await _taskService.DeleteTaskAsync(id, userId, role);
        return NoContent();
    }

    // ADD THIS METHOD INSIDE TasksController class
[HttpGet("resources/allocated")]
public async Task<IActionResult> GetAllocatedResourcesForAssignee([FromQuery] int assigneeId)
{
    if (assigneeId <= 0) return BadRequest("Invalid assignee ID");

    var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
    var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);

    // Optional: restrict to managers or same employee
    if (role == UserRole.Employee && userId != assigneeId)
        return Forbid();

    var allocatedResourceIds = await _taskService.GetAllocatedResourceIdsForAssigneeAsync(assigneeId);
    return Ok(allocatedResourceIds);
}
}