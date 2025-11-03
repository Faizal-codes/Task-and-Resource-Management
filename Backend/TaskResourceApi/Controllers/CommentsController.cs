using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskResourceApi.DTOs;
using TaskResourceApi.Middleware;
using TaskResourceApi.Models;
using TaskResourceApi.Services;
using TaskResourceApi.Middleware.Attributes;

namespace TaskResourceApi.Controllers;

[Route("api/comments")]
[ApiController]
[Authorize]
public class CommentsController : ControllerBase
{
    private readonly ICommentService _commentService;

    public CommentsController(ICommentService commentService)
    {
        _commentService = commentService;
    }

    [HttpGet("{taskId}")]
    public async System.Threading.Tasks.Task<IActionResult> GetComments(int taskId)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var role = Enum.Parse<UserRole>(User.FindFirst(ClaimTypes.Role)?.Value);
        var comments = await _commentService.GetCommentsAsync(taskId, userId, role);
        return Ok(comments);
    }

    [HttpPost]
    public async System.Threading.Tasks.Task<IActionResult> CreateComment([FromBody] CreateCommentDto dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        var comment = await _commentService.CreateCommentAsync(dto, userId);
        return CreatedAtAction(nameof(CreateComment), new { id = comment.Id }, comment);
    }
}