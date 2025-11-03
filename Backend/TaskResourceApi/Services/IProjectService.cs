using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface IProjectService
{
    System.Threading.Tasks.Task<IEnumerable<ProjectDto>> GetProjectsAsync(int userId, UserRole role);
    System.Threading.Tasks.Task<ProjectDto> GetProjectByIdAsync(int id, int userId, UserRole role);
    System.Threading.Tasks.Task<ProjectDto> CreateProjectAsync(CreateProjectDto dto, int createdById);
    System.Threading.Tasks.Task<ProjectDto> UpdateProjectAsync(int id, ProjectDto dto, int userId, UserRole role);
    System.Threading.Tasks.Task DeleteProjectAsync(int id, int userId, UserRole role);
}