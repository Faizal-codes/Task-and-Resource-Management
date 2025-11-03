using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public class ResourceService : IResourceService
{
    private readonly AppDbContext _context;

    public ResourceService(AppDbContext context)
    {
        _context = context;
    }

    public async System.Threading.Tasks.Task<IEnumerable<ResourceDto>> GetResourcesAsync(int userId, UserRole role)
    {
        var query = _context.Resources.AsQueryable();
        if (role != UserRole.Admin && role != UserRole.Manager)
            query = query.Where(r => r.AvailabilityStatus == ResourceAvailability.Available);

        var resources = await query.ToListAsync();

        return resources.Select(r => {
            var available = r.Quantity - r.InUse;
            if (available < 0) available = 0;
            return new ResourceDto
            {
                Id = r.Id,
                Name = r.Name,
                Type = r.Type.ToString(),
                Quantity = r.Quantity,
                InUse = r.InUse,
                Available = available,
                CreatedById = r.CreatedById,
                AvailabilityStatus = r.AvailabilityStatus.ToString()
            };
        }).ToList();
    }

    public async System.Threading.Tasks.Task<ResourceDto> GetResourceByIdAsync(int id, int userId, UserRole role)
    {
        var resource = await _context.Resources.FindAsync(id);
        if (resource == null) throw new Exception("Resource not found");

        var available = resource.Quantity - resource.InUse;
        if (available < 0) available = 0;

        return new ResourceDto
        {
            Id = resource.Id,
            Name = resource.Name,
            Type = resource.Type.ToString(),
            Quantity = resource.Quantity,
            InUse = resource.InUse,
            Available = available,
            CreatedById = resource.CreatedById,
            AvailabilityStatus = resource.AvailabilityStatus.ToString()
        };
    }

    public async System.Threading.Tasks.Task<ResourceDto> CreateResourceAsync(CreateResourceDto dto, int createdById)
    {
        var resource = new Resource
        {
            Name = dto.Name,
            Type = ResourceType.Equipment,
            Quantity = dto.Quantity,
            CreatedById = createdById,
            AvailabilityStatus = Enum.Parse<ResourceAvailability>(dto.AvailabilityStatus),
            InUse = 0
        };

        _context.Resources.Add(resource);
        await _context.SaveChangesAsync();

        return new ResourceDto
        {
            Id = resource.Id,
            Name = resource.Name,
            Type = resource.Type.ToString(),
            Quantity = resource.Quantity,
            InUse = resource.InUse,
            Available = resource.Quantity - resource.InUse,
            CreatedById = resource.CreatedById,
            AvailabilityStatus = resource.AvailabilityStatus.ToString()
        };
    }

    public async System.Threading.Tasks.Task<ResourceDto> UpdateResourceAsync(int id, ResourceDto dto, int userId, UserRole role)
    {
        var resource = await _context.Resources.FindAsync(id);
        if (resource == null) throw new Exception("Resource not found");

        if (role != UserRole.Admin && role != UserRole.Manager) throw new Exception("Unauthorized");

        resource.Name = dto.Name;
        resource.Type = ResourceType.Equipment; // enforce Equipment only
        resource.Quantity = dto.Quantity;
        resource.AvailabilityStatus = Enum.Parse<ResourceAvailability>(dto.AvailabilityStatus);

        await _context.SaveChangesAsync();

        var available = resource.Quantity - resource.InUse;
        if (available < 0) available = 0;

        return new ResourceDto
        {
            Id = resource.Id,
            Name = resource.Name,
            Type = resource.Type.ToString(),
            Quantity = resource.Quantity,
            InUse = resource.InUse,
            Available = available,
            CreatedById = resource.CreatedById,
            AvailabilityStatus = resource.AvailabilityStatus.ToString()
        };
    }

public async System.Threading.Tasks.Task DeleteResourceAsync(int id, int userId, UserRole role)
{
    var resource = await _context.Resources
        .Include(r => r.TaskResources)
        .FirstOrDefaultAsync(r => r.Id == id);

    if (resource == null) 
        throw new Exception("Resource not found");

    if (role != UserRole.Admin) 
        throw new Exception("Unauthorized");

    // Check if resource is currently allocated to any task
    if (resource.TaskResources != null && resource.TaskResources.Any())
    {
        throw new Exception("Resource in Use. Either delete the associated task or mark it done.");
    }

    _context.Resources.Remove(resource);
    await _context.SaveChangesAsync();
}
}