using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public class TaskResource
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    [ForeignKey("TaskId")]
    public Task Task { get; set; } = null!;
    public int ResourceId { get; set; }
    [ForeignKey("ResourceId")]
    public Resource Resource { get; set; } = null!;
}