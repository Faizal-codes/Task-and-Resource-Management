namespace TaskResourceApi.DTOs;

public class ResourceDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public int InUse { get; set; }
    public int Available { get; set; }
    public int CreatedById { get; set; }
    public string AvailabilityStatus { get; set; } = string.Empty;
}

public class CreateResourceDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string AvailabilityStatus { get; set; } = string.Empty;
}