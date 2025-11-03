using Microsoft.EntityFrameworkCore;
using TaskResourceApi.Models;

namespace TaskResourceApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<TaskResourceApi.Models.Task> Tasks { get; set; }
    public DbSet<Resource> Resources { get; set; }
    public DbSet<TaskResource> TaskResources { get; set; }
    public DbSet<Comment> Comments { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<TaskRating> TaskRatings { get; set; }
}