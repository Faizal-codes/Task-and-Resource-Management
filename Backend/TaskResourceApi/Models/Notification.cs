using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public enum NotificationType
{
    ProjectUpdate,
    TaskAssignment,
    ResourceAllocation,
    General
}

public enum NotificationStatus
{
    Unread,
    Read
}

public class Notification
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public NotificationStatus Status { get; set; }
    public int SenderId { get; set; }
    [ForeignKey("SenderId")]
    public User Sender { get; set; } = null!;
    public int ReceiverId { get; set; }
    [ForeignKey("ReceiverId")]
    public User Receiver { get; set; } = null!;
    public int? ProjectId { get; set; }
    [ForeignKey("ProjectId")]
    public Project? Project { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ReadAt { get; set; }
}
