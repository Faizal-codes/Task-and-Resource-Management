using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _context;

    public ProjectService(AppDbContext context)
    {
        _context = context;
    }

    public async System.Threading.Tasks.Task<IEnumerable<ProjectDto>> GetProjectsAsync(int userId, UserRole role)
    {
        var query = _context.Projects.AsQueryable();
        if (role == UserRole.Manager)
            query = query.Where(p => p.ManagerId == userId);
        else if (role == UserRole.Employee)
            query = query.Where(p => p.Tasks.Any(t => t.AssigneeId == userId)); // Uses the new Tasks property
        else if (role == UserRole.Client)
            query = query.Where(p => p.ClientId == userId); // Filter by client

        return await query.Include(p => p.Manager).Include(p => p.Client).Select(p => new ProjectDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            ManagerId = p.ManagerId,
            ManagerName = p.Manager.Name,
            ClientId = p.ClientId,
            ClientName = p.Client != null ? p.Client.Name : null,
            StartDate = p.StartDate,
            EndDate = p.EndDate,
            Status = p.Status.ToString()
        }).ToListAsync();
    }

    public async System.Threading.Tasks.Task<ProjectDto> GetProjectByIdAsync(int id, int userId, UserRole role)
    {
        var project = await _context.Projects.Include(p => p.Manager).Include(p => p.Client).FirstOrDefaultAsync(p => p.Id == id);
        if (project == null) throw new Exception("Project not found");

        if (role == UserRole.Manager && project.ManagerId != userId) throw new Exception("Unauthorized");
        if (role == UserRole.Client && project.ClientId != userId) throw new Exception("Unauthorized");
        // Add checks for other roles if needed

        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            ManagerId = project.ManagerId,
            ManagerName = project.Manager?.Name ?? string.Empty,
            ClientId = project.ClientId,
            ClientName = project.Client?.Name ?? null,
            StartDate = project.StartDate,
            EndDate = project.EndDate,
            Status = project.Status.ToString()
        };
    }

    public async System.Threading.Tasks.Task<ProjectDto> CreateProjectAsync(CreateProjectDto dto, int createdById)
    {
        var project = new Project
        {
            Name = dto.Name,
            Description = dto.Description,
            ManagerId = dto.ManagerId,
            ClientId = dto.ClientId,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Status = ProjectStatus.Planned
        };

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        // Load manager and client names for the response
        var manager = await _context.Users.FindAsync(project.ManagerId);
        var client = project.ClientId.HasValue ? await _context.Users.FindAsync(project.ClientId.Value) : null;

        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            ManagerId = project.ManagerId,
            ManagerName = manager?.Name ?? string.Empty,
            ClientId = project.ClientId,
            ClientName = client?.Name ?? null,
            StartDate = project.StartDate,
            EndDate = project.EndDate,
            Status = project.Status.ToString()
        };
    }

    public async System.Threading.Tasks.Task<ProjectDto> UpdateProjectAsync(int id, ProjectDto dto, int userId, UserRole role)
    {
        var project = await _context.Projects.Include(p => p.Tasks).FirstOrDefaultAsync(p => p.Id == id);
        if (project == null) throw new Exception("Project not found");

        if (role == UserRole.Manager && project.ManagerId != userId) throw new Exception("Unauthorized");

        // Check if trying to mark project as completed
        var newStatus = Enum.Parse<ProjectStatus>(dto.Status);
        if (newStatus == ProjectStatus.Completed)
        {
            // Check if all tasks are done
            var incompleteTasks = project.Tasks.Where(t => t.Status != TaskResourceApi.Models.TaskStatus.Done).ToList();
            if (incompleteTasks.Any())
            {
                throw new Exception($"Cannot complete project. {incompleteTasks.Count} task(s) are not yet completed: {string.Join(", ", incompleteTasks.Select(t => t.Title))}");
            }
        }

        project.Name = dto.Name;
        project.Description = dto.Description;
        project.ManagerId = dto.ManagerId;
        project.ClientId = dto.ClientId;
        project.StartDate = dto.StartDate;
        project.EndDate = dto.EndDate;
        project.Status = newStatus;

        await _context.SaveChangesAsync();

        // Load manager and client names for the response
        var manager = await _context.Users.FindAsync(project.ManagerId);
        var client = project.ClientId.HasValue ? await _context.Users.FindAsync(project.ClientId.Value) : null;

        // Return the updated DTO to fix CS0161
        return new ProjectDto
        {
            Id = project.Id,
            Name = project.Name,
            Description = project.Description,
            ManagerId = project.ManagerId,
            ManagerName = manager?.Name ?? string.Empty,
            ClientId = project.ClientId,
            ClientName = client?.Name ?? null,
            StartDate = project.StartDate,
            EndDate = project.EndDate,
            Status = project.Status.ToString()
        };
    }

    public async System.Threading.Tasks.Task DeleteProjectAsync(int id, int userId, UserRole role)
    {
        var project = await _context.Projects.FindAsync(id);
        if (project == null) throw new Exception("Project not found");

        if (role != UserRole.Admin) throw new Exception("Unauthorized");

        // Delete all associated notifications first to avoid FK constraint violation
        var notifications = await _context.Notifications.Where(n => n.ProjectId == id).ToListAsync();
        if (notifications.Any())
        {
            _context.Notifications.RemoveRange(notifications);
        }

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();
    }
}