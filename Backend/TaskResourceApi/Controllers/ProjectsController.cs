using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Models;
using TaskResourceApi.Services;
using TaskResourceApi.Middleware.Attributes;

namespace TaskResourceApi.Controllers;

[Route("api/projects")]
[ApiController]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;

    public ProjectsController(IProjectService projectService)
    {
        _projectService = projectService;
    }

    [HttpGet]
    public async Task<IActionResult> GetProjects()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var projects = await _projectService.GetProjectsAsync(userId, role);
        Console.WriteLine(projects);
        return Ok(projects);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProject(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var project = await _projectService.GetProjectByIdAsync(id, userId, role);
        return Ok(project);
    }

    [HttpPost]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> CreateProject([FromBody] CreateProjectDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var project = await _projectService.CreateProjectAsync(dto, userId);
        return CreatedAtAction(nameof(GetProject), new { id = project.Id }, project);
    }

    [HttpPut("{id}")]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> UpdateProject(int id, [FromBody] ProjectDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        await _projectService.UpdateProjectAsync(id, dto, userId, role);
        return NoContent();
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        await _projectService.DeleteProjectAsync(id, userId, role);
        return NoContent();
    }

    [HttpPut("{id}/status")]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> UpdateProjectStatus(int id, [FromBody] ProjectStatusUpdateDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        
        // Get the current project to update just the status
        var project = await _projectService.GetProjectByIdAsync(id, userId, role);
        var projectDto = new ProjectDto
        {
            Name = project.Name,
            Description = project.Description,
            ManagerId = project.ManagerId,
            ClientId = project.ClientId,
            StartDate = project.StartDate,
            EndDate = project.EndDate,
            Status = dto.Status
        };
        
        await _projectService.UpdateProjectAsync(id, projectDto, userId, role);
        return NoContent();
    }
}