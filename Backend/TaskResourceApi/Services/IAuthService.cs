using TaskResourceApi.DTOs;
using TaskResourceApi.Models;

namespace TaskResourceApi.Services;

public interface IAuthService
{
    System.Threading.Tasks.Task<UserResponseDto> LoginAsync(UserLoginDto loginDto); // Changed to accept UserLoginDto
    System.Threading.Tasks.Task<UserResponseDto> RegisterAsync(UserRegisterDto registerDto);
    System.Threading.Tasks.Task<UserResponseDto> GetUserByIdAsync(int id);
    System.Threading.Tasks.Task<IEnumerable<User>> GetAllUsersAsync();
    System.Threading.Tasks.Task DeleteUserAsync(int id);
    System.Threading.Tasks.Task<UserResponseDto> GetCurrentUserAsync(int userId); // Added this method
    System.Threading.Tasks.Task<UserResponseDto> UpdateUserAsync(int userId, UserUpdateDto dto);
}