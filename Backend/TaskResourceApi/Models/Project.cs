using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace TaskResourceApi.Models;

public enum ProjectStatus
{
    Planned,
    Ongoing,
    Completed
}

public class Project
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int ManagerId { get; set; }
    [ForeignKey("ManagerId")]
    public User Manager { get; set; } = null!;
    public int? ClientId { get; set; }
    [ForeignKey("ClientId")]
    public User? Client { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public ProjectStatus Status { get; set; }

    public ICollection<TaskResourceApi.Models.Task> Tasks { get; set; } = new List<TaskResourceApi.Models.Task>();
}