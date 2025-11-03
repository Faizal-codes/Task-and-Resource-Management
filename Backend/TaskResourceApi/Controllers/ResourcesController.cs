using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Models;
using TaskResourceApi.Services;
using TaskResourceApi.Middleware.Attributes;

namespace TaskResourceApi.Controllers;

[Route("api/resources")]
[ApiController]
[Authorize]
public class ResourcesController : ControllerBase
{
    private readonly IResourceService _resourceService;

    public ResourcesController(IResourceService resourceService)
    {
        _resourceService = resourceService;
    }

    [HttpGet]
    public async System.Threading.Tasks.Task<IActionResult> GetResources()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var resources = await _resourceService.GetResourcesAsync(userId, role);
        return Ok(resources);
    }

    [HttpGet("{id}")]
    public async System.Threading.Tasks.Task<IActionResult> GetResource(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var resource = await _resourceService.GetResourceByIdAsync(id, userId, role);
        return Ok(resource);
    }

    [HttpPost]
    [RoleAuthorize("Admin", "Manager")]
    public async System.Threading.Tasks.Task<IActionResult> CreateResource([FromBody] CreateResourceDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var resource = await _resourceService.CreateResourceAsync(dto, userId);
        return CreatedAtAction(nameof(GetResource), new { id = resource.Id }, resource);
    }

    [HttpPut("{id}")]
    [RoleAuthorize("Admin", "Manager")]
    public async System.Threading.Tasks.Task<IActionResult> UpdateResource(int id, [FromBody] ResourceDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var updatedResource = await _resourceService.UpdateResourceAsync(id, dto, userId, role);
        return Ok(updatedResource);
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("Admin")]
    public async System.Threading.Tasks.Task<IActionResult> DeleteResource(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        await _resourceService.DeleteResourceAsync(id, userId, role);
        return NoContent();
    }
}