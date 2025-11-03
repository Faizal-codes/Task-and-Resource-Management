using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Models;
using TaskResourceApi.Services;
using TaskResourceApi.Middleware.Attributes;

namespace TaskResourceApi.Controllers;

[Route("api/notifications")]
[ApiController]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications([FromQuery] string? filter = null)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var notifications = await _notificationService.GetNotificationsAsync(userId, role, filter);
        return Ok(notifications);
    }

    [HttpPost]
    [RoleAuthorize("Admin", "Manager")]
    public async Task<IActionResult> CreateNotification([FromBody] CreateNotificationDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var notification = await _notificationService.CreateNotificationAsync(dto, userId);
        return CreatedAtAction(nameof(CreateNotification), new { id = notification.Id }, notification);
    }

    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        await _notificationService.MarkAsReadAsync(id, userId);
        return NoContent();
    }

    [HttpPut("read-all")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        await _notificationService.MarkAllAsReadAsync(userId);
        return NoContent();
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var count = await _notificationService.GetUnreadCountAsync(userId);
        return Ok(new { count });
    }
}
