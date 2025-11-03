using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface ICommentService
{
    System.Threading.Tasks.Task<IEnumerable<CommentDto>> GetCommentsAsync(int taskId, int userId, UserRole role);
    System.Threading.Tasks.Task<CommentDto> CreateCommentAsync(CreateCommentDto dto, int userId);
}