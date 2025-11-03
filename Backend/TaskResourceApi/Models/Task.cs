using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public enum TaskPriority
{
    Low,
    Medium,
    High
}

public enum TaskStatus
{
    ToDo,
    InProgress,
    Done
}

public class Task
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    [ForeignKey("ProjectId")]
    public Project Project { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int? AssigneeId { get; set; }
    [ForeignKey("AssigneeId")]
    public User? Assignee { get; set; }
    public TaskPriority Priority { get; set; }
    public TaskStatus Status { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public virtual ICollection<TaskResource> TaskResources { get; set; } = new List<TaskResource>();
}