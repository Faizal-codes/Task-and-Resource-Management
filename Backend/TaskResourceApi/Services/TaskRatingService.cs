using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface ITaskRatingService
{
    Task<IEnumerable<TaskRatingDto>> GetCompletedTasksForRatingAsync(int managerId);
    Task<TaskRatingDto> CreateTaskRatingAsync(CreateTaskRatingDto dto, int managerId);
    Task<IEnumerable<TaskRatingDto>> GetEmployeeRatingsAsync(int employeeId);
    Task<IEnumerable<EmployeeRatingSummaryDto>> GetAllEmployeeRatingsAsync();
    Task<CompanyRatingSummaryDto> GetCompanyRatingSummaryAsync();
    Task<double> GetEmployeeAverageRatingAsync(int employeeId);
}

public class TaskRatingService : ITaskRatingService
{
    private readonly AppDbContext _context;
    private readonly ILogger<TaskRatingService> _logger;

    public TaskRatingService(AppDbContext context, ILogger<TaskRatingService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<IEnumerable<TaskRatingDto>> GetCompletedTasksForRatingAsync(int managerId)
    {
        // Get completed tasks from projects managed by this manager
        var completedTasks = await _context.Tasks
            .Include(t => t.Project)
            .Include(t => t.Assignee)
            .Where(t => t.Status == TaskResourceApi.Models.TaskStatus.Done && 
                       t.Project.ManagerId == managerId &&
                       !_context.TaskRatings.Any(tr => tr.TaskId == t.Id))
            .Select(t => new TaskRatingDto
            {
                TaskId = t.Id,
                TaskTitle = t.Title,
                EmployeeId = t.AssigneeId ?? 0,
                EmployeeName = t.Assignee != null ? t.Assignee.Name : "Unassigned",
                ManagerId = managerId,
                ManagerName = t.Project.Manager.Name,
                Rating = 0,
                CreatedAt = t.UpdatedAt
            })
            .ToListAsync();

        return completedTasks;
    }

public async Task<TaskRatingDto> CreateTaskRatingAsync(CreateTaskRatingDto dto, int managerId)
{
    _logger.LogInformation("Starting CreateTaskRatingAsync for TaskId: {TaskId}, ManagerId: {ManagerId}", dto.TaskId, managerId);

    // Verify the task exists and is completed
    var task = await _context.Tasks
        .Include(t => t.Project)  // Include the Project so we can check the ManagerId
        .Include(t => t.Assignee)
        .FirstOrDefaultAsync(t => t.Id == dto.TaskId);

    if (task == null)
    {
        _logger.LogError("Task with TaskId {TaskId} not found", dto.TaskId);
        throw new Exception("Task not found");
    }

    _logger.LogInformation("Task found: {TaskTitle}, Status: {TaskStatus}", task.Title, task.Status);

    if (task.Status != TaskResourceApi.Models.TaskStatus.Done)
    {
        _logger.LogError("Task with TaskId {TaskId} is not completed. Status: {TaskStatus}", task.Id, task.Status);
        throw new Exception("Task must be completed before rating");
    }

    // Check if the project and manager are valid
    if (task.Project == null)
    {
        _logger.LogError("Project is missing for TaskId: {TaskId}", task.Id);
        throw new Exception("Project is missing for TaskId: " + task.Id);
    }

    _logger.LogInformation("Project found for TaskId: {TaskId}, ProjectId: {ProjectId}, ManagerId: {ManagerId}",
        task.Id, task.ProjectId, task.Project.ManagerId);

    if (task.Project.ManagerId != managerId)
    {
        _logger.LogError("ManagerId {ManagerId} does not match Project's ManagerId {ProjectManagerId} for TaskId: {TaskId}",
            managerId, task.Project.ManagerId, task.Id);
        throw new Exception("Only the project manager can rate tasks");
    }

    // Check if rating already exists
    var existingRating = await _context.TaskRatings
        .FirstOrDefaultAsync(tr => tr.TaskId == dto.TaskId);

    if (existingRating != null)
    {
        _logger.LogError("Task with TaskId {TaskId} has already been rated", dto.TaskId);
        throw new Exception("Task has already been rated");
    }

    // Log the data before saving the rating
    _logger.LogInformation("Creating new rating for TaskId: {TaskId}, EmployeeId: {EmployeeId}, Rating: {Rating}",
        dto.TaskId, dto.EmployeeId, dto.Rating);

    var rating = new TaskRating
    {
        TaskId = dto.TaskId,
        EmployeeId = dto.EmployeeId,
        ManagerId = managerId,
        Rating = dto.Rating,
        Comments = dto.Comments,
        CreatedAt = DateTime.UtcNow
    };

    _context.TaskRatings.Add(rating);
    await _context.SaveChangesAsync();

    _logger.LogInformation("Task rating created with Id: {RatingId}", rating.Id);

    return new TaskRatingDto
    {
        Id = rating.Id,
        TaskId = rating.TaskId,
        TaskTitle = task.Title,
        EmployeeId = rating.EmployeeId,
        EmployeeName = task.Assignee?.Name ?? "Unassigned",
        ManagerId = rating.ManagerId,
        // ManagerName = task.Project.Manager.Name,
        Rating = rating.Rating,
        Comments = rating.Comments,
        CreatedAt = rating.CreatedAt
    };
}


    public async Task<IEnumerable<TaskRatingDto>> GetEmployeeRatingsAsync(int employeeId)
    {
        return await _context.TaskRatings
            .Include(tr => tr.Task)
            .Include(tr => tr.Employee)
            .Include(tr => tr.Manager)
            .Where(tr => tr.EmployeeId == employeeId)
            .Select(tr => new TaskRatingDto
            {
                Id = tr.Id,
                TaskId = tr.TaskId,
                TaskTitle = tr.Task.Title,
                EmployeeId = tr.EmployeeId,
                EmployeeName = tr.Employee.Name,
                ManagerId = tr.ManagerId,
                ManagerName = tr.Manager.Name,
                Rating = tr.Rating,
                Comments = tr.Comments,
                CreatedAt = tr.CreatedAt
            })
            .OrderByDescending(tr => tr.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<EmployeeRatingSummaryDto>> GetAllEmployeeRatingsAsync()
    {
        var employeeRatings = await _context.TaskRatings
            .Include(tr => tr.Employee)
            .GroupBy(tr => new { tr.EmployeeId, tr.Employee.Name })
            .Select(g => new EmployeeRatingSummaryDto
            {
                EmployeeId = g.Key.EmployeeId,
                EmployeeName = g.Key.Name,
                AverageRating = g.Average(tr => tr.Rating),
                TotalRatings = g.Count(),
                TotalTasks = _context.Tasks.Count(t => t.AssigneeId == g.Key.EmployeeId)
            })
            .OrderByDescending(er => er.AverageRating)
            .ToListAsync();

        return employeeRatings;
    }

    public async Task<CompanyRatingSummaryDto> GetCompanyRatingSummaryAsync()
    {
        var allRatings = await _context.TaskRatings.ToListAsync();
        var employeeRatings = await GetAllEmployeeRatingsAsync();

        return new CompanyRatingSummaryDto
        {
            CompanyAverageRating = allRatings.Any() ? allRatings.Average(r => r.Rating) : 0,
            TotalEmployees = employeeRatings.Count(),
            TotalRatings = allRatings.Count,
            EmployeeRatings = employeeRatings.ToList()
        };
    }

    public async Task<double> GetEmployeeAverageRatingAsync(int employeeId)
    {
        var ratings = await _context.TaskRatings
            .Where(tr => tr.EmployeeId == employeeId)
            .Select(tr => tr.Rating)
            .ToListAsync();

        return ratings.Any() ? ratings.Average() : 0;
    }
}

