using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Data;
using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public class CommentService : ICommentService
{
    private readonly AppDbContext _context;
    private readonly INotificationService _notificationService;

    public CommentService(AppDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async System.Threading.Tasks.Task<IEnumerable<CommentDto>> GetCommentsAsync(int taskId, int userId, UserRole role)
    {
        var query = _context.Comments
            .Where(c => c.TaskId == taskId)
            .Include(c => c.User);
        // No additional filters, but can add if needed

        return await query.Select(c => new CommentDto
        {
            Id = c.Id,
            TaskId = c.TaskId,
            UserId = c.UserId,
            Message = c.Message,
            Timestamp = c.Timestamp,
            AuthorName = c.User.Name
        }).ToListAsync();
    }

    public async System.Threading.Tasks.Task<CommentDto> CreateCommentAsync(CreateCommentDto dto, int userId)
    {
        // Get task and project information for notification
        var task = await _context.Tasks
            .Include(t => t.Project)
            .Include(t => t.Assignee)
            .FirstOrDefaultAsync(t => t.Id == dto.TaskId);
        
        if (task == null) throw new Exception("Task not found");

        var comment = new Comment
        {
            TaskId = dto.TaskId,
            UserId = userId,
            Message = dto.Message,
            Timestamp = DateTime.UtcNow
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();

// Send notification to project manager if comment is not from the manager
if (task.Project.ManagerId != userId)
{
    try
    {
        await _notificationService.CreateNotificationAsync(new CreateNotificationDto
        {
            Title = $"New Comment on Task '{task.Title}'",
            Message = dto.Message, // Use the actual comment message
            Type = "TaskAssignment",
            ReceiverId = task.Project.ManagerId,
            ProjectId = task.Project.Id
        }, userId);
    }
    catch (Exception ex)
    {
        // Log error but don't fail the comment creation
        Console.WriteLine($"Failed to send notification: {ex.Message}");
    }
}

        // Get the user's name
        var user = await _context.Users.FindAsync(userId);
        
        return new CommentDto
        {
            Id = comment.Id,
            TaskId = comment.TaskId,
            UserId = comment.UserId,
            Message = comment.Message,
            Timestamp = comment.Timestamp,
            AuthorName = user?.Name ?? "Unknown User"
        };
    }
}