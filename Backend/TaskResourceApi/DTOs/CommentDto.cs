namespace TaskResourceApi.DTOs;

public class CommentDto
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    public int UserId { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string AuthorName { get; set; } = string.Empty;
}

public class CreateCommentDto
{
    public int TaskId { get; set; }
    public string Message { get; set; } = string.Empty;
}