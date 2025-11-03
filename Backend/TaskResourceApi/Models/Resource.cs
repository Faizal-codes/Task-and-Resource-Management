using System.ComponentModel.DataAnnotations.Schema;

namespace TaskResourceApi.Models;

public enum ResourceType
{
    Human,
    Equipment,
    Budget,
    Other
}

public enum ResourceAvailability
{
    Available,
    InUse,
    Reserved
}

public class Resource
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ResourceType Type { get; set; }
    public int Quantity { get; set; }
    public int CreatedById { get; set; }
    [ForeignKey("CreatedById")]
    public User CreatedBy { get; set; } = null!;
    public ResourceAvailability AvailabilityStatus { get; set; }
    public int InUse { get; set; }
    public virtual ICollection<TaskResource> TaskResources { get; set; } = new List<TaskResource>();

}