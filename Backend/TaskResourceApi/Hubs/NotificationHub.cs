using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using TaskResourceApi.Services;

[Authorize]
public class NotificationHub : Hub
{
    private readonly INotificationService _notificationService;

    public NotificationHub(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    public override async Task OnConnectedAsync()
    {
        try
        {
            var userId = int.Parse(Context.User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            await Groups.AddToGroupAsync(Context.ConnectionId, $"User_{userId}");

            var count = await _notificationService.GetUnreadCountAsync(userId);
            await Clients.Caller.SendAsync("unreadCount", count);

            Console.WriteLine($"[SignalR] User {userId} connected. Unread: {count}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SignalR ERROR] {ex.Message}");
            Context.Abort();
        }

        await base.OnConnectedAsync();
    }
}