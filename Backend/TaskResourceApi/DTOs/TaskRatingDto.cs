namespace TaskResourceApi.DTOs;

public class TaskRatingDto
{
    public int Id { get; set; }
    public int TaskId { get; set; }
    public string TaskTitle { get; set; } = string.Empty;
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public int ManagerId { get; set; }
    public string ManagerName { get; set; } = string.Empty;
    public int Rating { get; set; }
    public string? Comments { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateTaskRatingDto
{
    public int TaskId { get; set; }
    public int EmployeeId { get; set; }
    public int Rating { get; set; }
    public string? Comments { get; set; }
}

public class EmployeeRatingSummaryDto
{
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public double AverageRating { get; set; }
    public int TotalRatings { get; set; }
    public int TotalTasks { get; set; }
}

public class CompanyRatingSummaryDto
{
    public double CompanyAverageRating { get; set; }
    public int TotalEmployees { get; set; }
    public int TotalRatings { get; set; }
    public List<EmployeeRatingSummaryDto> EmployeeRatings { get; set; } = new List<EmployeeRatingSummaryDto>();
}

