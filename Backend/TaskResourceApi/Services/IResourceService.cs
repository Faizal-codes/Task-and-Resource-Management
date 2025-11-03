using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface IResourceService
{
    System.Threading.Tasks.Task<IEnumerable<ResourceDto>> GetResourcesAsync(int userId, UserRole role);
    System.Threading.Tasks.Task<ResourceDto> GetResourceByIdAsync(int id, int userId, UserRole role);
    System.Threading.Tasks.Task<ResourceDto> CreateResourceAsync(CreateResourceDto dto, int createdById);
    System.Threading.Tasks.Task<ResourceDto> UpdateResourceAsync(int id, ResourceDto dto, int userId, UserRole role);
    System.Threading.Tasks.Task DeleteResourceAsync(int id, int userId, UserRole role);
}