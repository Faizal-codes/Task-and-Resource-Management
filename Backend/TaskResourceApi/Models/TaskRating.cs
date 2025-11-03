using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public class TaskRating
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    [ForeignKey("TaskId")]
    public Task Task { get; set; } = null!;
    public int EmployeeId { get; set; }
    [ForeignKey("EmployeeId")]
    public User Employee { get; set; } = null!;
    public int ManagerId { get; set; }
    [ForeignKey("ManagerId")]
    public User Manager { get; set; } = null!;
    public int Rating { get; set; } // Rating out of 10
    public string? Comments { get; set; }
    public DateTime CreatedAt { get; set; }
}

