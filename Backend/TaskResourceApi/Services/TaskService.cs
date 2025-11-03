using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    private static bool TryParseEnum<TEnum>(string? value, out TEnum result) where TEnum : struct, Enum
    {
        result = default;
        if (string.IsNullOrWhiteSpace(value)) return false;
        var normalized = value.Replace(" ", "").Replace("-", "");
        return Enum.TryParse<TEnum>(normalized, ignoreCase: true, out result);
    }

    public async System.Threading.Tasks.Task<IEnumerable<TaskDto>> GetTasksAsync(int userId, UserRole role, int? projectId = null)
    {
        var query = _context.Tasks
            .Include(t => t.Assignee)
            .Include(t => t.Project)
            .Include(t => t.TaskResources).ThenInclude(tr => tr.Resource)
            .AsQueryable();
        if (projectId.HasValue)
            query = query.Where(t => t.ProjectId == projectId.Value);

        if (role == UserRole.Manager)
            query = query.Where(t => t.Project.ManagerId == userId);
        else if (role == UserRole.Employee)
            query = query.Where(t => t.AssigneeId == userId);
        else if (role == UserRole.Client)
            query = query;

        return await query.Select(t => new TaskDto
        {
            Id = t.Id,
            ProjectId = t.ProjectId,
            Title = t.Title,
            Description = t.Description,
            AssigneeId = t.AssigneeId,
            Priority = t.Priority.ToString(),
            Status = t.Status.ToString(),
            DueDate = t.DueDate,
            ResourceNames = string.Join(",", t.TaskResources.Select(tr => tr.Resource.Name))
        }).ToListAsync();
    }

    public async System.Threading.Tasks.Task<TaskDto> GetTaskByIdAsync(int id, int userId, UserRole role)
    {
        var task = await _context.Tasks
            .Include(t => t.Assignee)
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id);
        if (task == null) throw new Exception("Task not found");

        if (role == UserRole.Manager && task.Project.ManagerId != userId) throw new Exception("Unauthorized");
        if (role == UserRole.Employee && task.AssigneeId != userId) throw new Exception("Unauthorized");

        return new TaskDto
        {
            Id = task.Id,
            ProjectId = task.ProjectId,
            Title = task.Title,
            Description = task.Description,
            AssigneeId = task.AssigneeId,
            Priority = task.Priority.ToString(),
            Status = task.Status.ToString(),
            DueDate = task.DueDate
        };
    }

    public async System.Threading.Tasks.Task<TaskDto> CreateTaskAsync(CreateTaskDto dto, int createdById)
    {
        var task = new TaskResourceApi.Models.Task
        {
            ProjectId = dto.ProjectId,
            Title = dto.Title,
            Description = dto.Description,
            AssigneeId = dto.AssigneeId,
            DueDate = dto.DueDate,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        if (TryParseEnum<TaskPriority>(dto.Priority, out var pr)) task.Priority = pr;
        if (TryParseEnum<TaskResourceApi.Models.TaskStatus>(dto.Status, out var st)) task.Status = st;

        // Check if task status is ToDo or InProgress and has resources to allocate
        bool shouldAllocateResources = (task.Status == TaskResourceApi.Models.TaskStatus.ToDo ||
                                       task.Status == TaskResourceApi.Models.TaskStatus.InProgress) &&
                                       dto.ResourceIds != null &&
                                       dto.ResourceIds.Any();

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        // If resources need to be allocated, validate and update them
        if (shouldAllocateResources)
        {
            foreach (var resourceId in dto.ResourceIds)
            {
                var resource = await _context.Resources.FindAsync(resourceId);
                if (resource == null)
                {
                    throw new Exception($"Resource with ID {resourceId} not found");
                }

                // Check if resource can be allocated (quantity > inUse)
                if (resource.Quantity <= resource.InUse)
                {
                    throw new Exception($"Resource '{resource.Name}' is fully allocated and cannot be assigned to this task");
                }

                // Create task-resource relationship
                var taskResource = new TaskResource
                {
                    TaskId = task.Id,
                    ResourceId = resourceId
                };

                _context.TaskResources.Add(taskResource);

                // Increment inUse count
                resource.InUse += 1;

                // Update availability status if needed
                if (resource.InUse >= resource.Quantity)
                {
                    resource.AvailabilityStatus = ResourceAvailability.InUse;
                }
            }

            await _context.SaveChangesAsync();
        }

        return new TaskDto
        {
            Id = task.Id,
            ProjectId = task.ProjectId,
            Title = task.Title,
            Description = task.Description,
            AssigneeId = task.AssigneeId,
            Priority = task.Priority.ToString(),
            Status = task.Status.ToString(),
            DueDate = task.DueDate
        };
    }

    public async System.Threading.Tasks.Task<TaskDto> UpdateTaskAsync(int id, TaskDto dto, int userId, UserRole role)
    {
        var task = await _context.Tasks
            .Include(t => t.Project)
            .FirstOrDefaultAsync(t => t.Id == id);
        if (task == null) throw new Exception("Task not found");

        if (role == UserRole.Manager && task.Project.ManagerId != userId) throw new Exception("Unauthorized");
        if (role == UserRole.Employee && task.AssigneeId != userId) throw new Exception("Unauthorized");

        var previousStatus = task.Status;

        if (!string.IsNullOrWhiteSpace(dto.Title)) task.Title = dto.Title;
        if (!string.IsNullOrWhiteSpace(dto.Description)) task.Description = dto.Description;
        if (dto.AssigneeId.HasValue) task.AssigneeId = dto.AssigneeId;
        if (!string.IsNullOrWhiteSpace(dto.Priority) && TryParseEnum<TaskPriority>(dto.Priority, out var p))
            task.Priority = p;
        if (!string.IsNullOrWhiteSpace(dto.Status) && TryParseEnum<TaskResourceApi.Models.TaskStatus>(dto.Status, out var s))
            task.Status = s;
        if (dto.DueDate.HasValue) task.DueDate = dto.DueDate;
        task.UpdatedAt = DateTime.UtcNow;

        // If transitioning to Done, decrement inUse for all resources used by this task
        if (!string.IsNullOrWhiteSpace(dto.Status) &&
            TryParseEnum<TaskResourceApi.Models.TaskStatus>(dto.Status, out var toStatus) &&
            toStatus == TaskResourceApi.Models.TaskStatus.Done &&
            previousStatus != TaskResourceApi.Models.TaskStatus.Done)
        {
            // Get all task-resource relationships from the TaskResources table
            var taskResources = await _context.TaskResources
                .Where(tr => tr.TaskId == id)
                .Include(tr => tr.Resource)
                .ToListAsync();

            foreach (var taskResource in taskResources)
            {
                var resource = taskResource.Resource;
                // Decrement inUse count
                resource.InUse = Math.Max(0, resource.InUse - 1);

                // Update availability status
                resource.AvailabilityStatus = resource.InUse >= resource.Quantity
                    ? ResourceAvailability.InUse
                    : ResourceAvailability.Available;
            }
        }

        await _context.SaveChangesAsync();

        return new TaskDto
        {
            Id = task.Id,
            ProjectId = task.ProjectId,
            Title = task.Title,
            Description = task.Description,
            AssigneeId = task.AssigneeId,
            Priority = task.Priority.ToString(),
            Status = task.Status.ToString(),
            DueDate = task.DueDate
        };
    }

    public async System.Threading.Tasks.Task DeleteTaskAsync(int id, int userId, UserRole role)
    {
        // Fetch the task along with its related Project and TaskResources to avoid null reference errors
        var task = await _context.Tasks
                                 .Include(t => t.Project)
                                 .Include(t => t.TaskResources)
                                     .ThenInclude(tr => tr.Resource)
                                 .FirstOrDefaultAsync(t => t.Id == id);

        // Check if the task was found
        if (task == null)
            throw new Exception("Task not found");

        // Check if the task's Project is null
        if (task.Project == null)
            throw new Exception("Task's Project is missing.");

        // Check if the user has the correct role and if the user is the manager of the project
        if (role != UserRole.Manager || task.Project.ManagerId != userId)
            throw new Exception("Unauthorized");

        // Free all allocated resources before deletion
        foreach (var taskResource in task.TaskResources)
        {
            var resource = taskResource.Resource;
            resource.InUse = Math.Max(0, resource.InUse - 1);
            resource.AvailabilityStatus = resource.InUse >= resource.Quantity
                ? ResourceAvailability.InUse
                : ResourceAvailability.Available;
        }

        // Remove the task from the context
        _context.Tasks.Remove(task);

        // Save changes to the database
        await _context.SaveChangesAsync();
    }

    // ADD THIS METHOD TO TaskService class
public async System.Threading.Tasks.Task<IEnumerable<int>> GetAllocatedResourceIdsForAssigneeAsync(int assigneeId)
{
    var allocatedResourceIds = await _context.TaskResources
        .Where(tr => tr.Task.AssigneeId == assigneeId &&
                     (tr.Task.Status == TaskResourceApi.Models.TaskStatus.ToDo || tr.Task.Status == TaskResourceApi.Models.TaskStatus.InProgress))
        .Select(tr => tr.ResourceId)
        .Distinct()
        .ToListAsync();

    return allocatedResourceIds;
}
}