using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public class Comment
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    [ForeignKey("TaskId")]
    public Task Task { get; set; } = null!;
    public int UserId { get; set; }
    [ForeignKey("UserId")]
    public User User { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}