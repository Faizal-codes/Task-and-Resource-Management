using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;
using System.Threading.Tasks;
using Microsoft.AspNetCore.SignalR;

namespace TaskResourceApi.Services;

public interface INotificationService
{
    System.Threading.Tasks.Task<IEnumerable<NotificationDto>> GetNotificationsAsync(int userId, UserRole role, string? filter = null);
    System.Threading.Tasks.Task<NotificationDto> CreateNotificationAsync(CreateNotificationDto dto, int senderId);
    System.Threading.Tasks.Task MarkAsReadAsync(int notificationId, int userId);
    System.Threading.Tasks.Task MarkAllAsReadAsync(int userId);
    System.Threading.Tasks.Task<int> GetUnreadCountAsync(int userId);
}

public class NotificationService : INotificationService
{
    private readonly AppDbContext _context;
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(AppDbContext context, IHubContext<NotificationHub> hubContext)
    {
_context = context ?? throw new ArgumentNullException(nameof(context));
    _hubContext = hubContext;
    }

    public async System.Threading.Tasks.Task<IEnumerable<NotificationDto>> GetNotificationsAsync(int userId, UserRole role, string? filter = null)
    {
        var query = _context.Notifications
            .Include(n => n.Sender)
            .Include(n => n.Receiver)
            .Include(n => n.Project)
            .AsQueryable();

        // Apply filter
        if (!string.IsNullOrEmpty(filter))
        {
            if (filter.ToLower() == "sent")
            {
                query = query.Where(n => n.SenderId == userId);
            }
            else if (filter.ToLower() == "received")
            {
                query = query.Where(n => n.ReceiverId == userId);
            }
        }
        else
        {
            // For "all" filter, show both sent and received
            query = query.Where(n => n.SenderId == userId || n.ReceiverId == userId);
        }

        var notifications = await query
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();

        return notifications.Select(n => new NotificationDto
        {
            Id = n.Id,
            Title = n.Title,
            Message = n.Message,
            Type = n.Type.ToString(),
            Status = n.Status.ToString(),
            SenderId = n.SenderId,
            SenderName = n.Sender.Name,
            ReceiverId = n.ReceiverId,
            ReceiverName = n.Receiver.Name,
            ProjectId = n.ProjectId,
            ProjectName = n.Project?.Name,
            CreatedAt = n.CreatedAt,
            ReadAt = n.ReadAt
        });
    }

    public async System.Threading.Tasks.Task<NotificationDto> CreateNotificationAsync(CreateNotificationDto dto, int senderId)
    {
        if (!Enum.TryParse<NotificationType>(dto.Type, true, out var type))
            throw new Exception("Invalid notification type");

        var notification = new Notification
        {
            Title = dto.Title,
            Message = dto.Message,
            Type = type,
            Status = NotificationStatus.Unread,
            SenderId = senderId,
            ReceiverId = dto.ReceiverId,
            ProjectId = dto.ProjectId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        var count = await GetUnreadCountAsync(dto.ReceiverId);
await _hubContext.Clients.Group($"User_{dto.ReceiverId}")
    .SendAsync("unreadCount", count);

        // Load related data for response
        await _context.Entry(notification)
            .Reference(n => n.Sender)
            .LoadAsync();
        await _context.Entry(notification)
            .Reference(n => n.Receiver)
            .LoadAsync();
        if (notification.ProjectId.HasValue)
        {
            await _context.Entry(notification)
                .Reference(n => n.Project)
                .LoadAsync();
        }

        return new NotificationDto
        {
            Id = notification.Id,
            Title = notification.Title,
            Message = notification.Message,
            Type = notification.Type.ToString(),
            Status = notification.Status.ToString(),
            SenderId = notification.SenderId,
            SenderName = notification.Sender.Name,
            ReceiverId = notification.ReceiverId,
            ReceiverName = notification.Receiver.Name,
            ProjectId = notification.ProjectId,
            ProjectName = notification.Project?.Name,
            CreatedAt = notification.CreatedAt,
            ReadAt = notification.ReadAt
        };
    }

    public async System.Threading.Tasks.Task MarkAsReadAsync(int notificationId, int userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.ReceiverId == userId);

        if (notification != null && notification.Status == NotificationStatus.Unread)
        {
            notification.Status = NotificationStatus.Read;
            notification.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }

    public async System.Threading.Tasks.Task MarkAllAsReadAsync(int userId)
    {
        var unreadNotifications = await _context.Notifications
            .Where(n => n.ReceiverId == userId && n.Status == NotificationStatus.Unread)
            .ToListAsync();

        foreach (var notification in unreadNotifications)
        {
            notification.Status = NotificationStatus.Read;
            notification.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync();
    }

public async Task<int> GetUnreadCountAsync(int userId)
{
    try
    {
        return await _context.Notifications
            .Where(n => n.ReceiverId == userId && n.Status == NotificationStatus.Unread)
            .CountAsync();
    }
    catch (Exception ex)
    {
        Console.WriteLine($"DB Error in GetUnreadCountAsync: {ex.Message}");
        return 0; // Fallback
    }
}
}
