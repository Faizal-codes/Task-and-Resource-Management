using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface ITaskService
{
    System.Threading.Tasks.Task<IEnumerable<TaskDto>> GetTasksAsync(int userId, UserRole role, int? projectId = null);
    System.Threading.Tasks.Task<TaskDto> GetTaskByIdAsync(int id, int userId, UserRole role);
    System.Threading.Tasks.Task<TaskDto> CreateTaskAsync(CreateTaskDto dto, int createdById);
    System.Threading.Tasks.Task<TaskDto> UpdateTaskAsync(int id, TaskDto dto, int userId, UserRole role);
    System.Threading.Tasks.Task DeleteTaskAsync(int id, int userId, UserRole role);
    // ADD THIS LINE TO ITaskService interface
    System.Threading.Tasks.Task<IEnumerable<int>> GetAllocatedResourceIdsForAssigneeAsync(int assigneeId);
}