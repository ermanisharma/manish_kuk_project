using Microsoft.EntityFrameworkCore;
using Server.Models;

namespace Server.Data;

public class PortfolioDbContext : DbContext
{
    public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<BlogPost> BlogPosts { get; set; }
    public DbSet<GuestbookEntry> GuestbookEntries { get; set; }
    public DbSet<Project> Projects { get; set; }
    public DbSet<ContactMessage> ContactMessages { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.HasIndex(e => new { e.Provider, e.ProviderId }).IsUnique();
        });

        // BlogPost configuration
        modelBuilder.Entity<BlogPost>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.HasIndex(e => e.IsPublished);
            entity.HasIndex(e => e.CreatedAt);
            
            entity.HasOne(e => e.Author)
                  .WithMany(u => u.BlogPosts)
                  .HasForeignKey(e => e.AuthorId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // GuestbookEntry configuration
        modelBuilder.Entity<GuestbookEntry>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.IsApproved);
            entity.HasIndex(e => e.CreatedAt);
            
            entity.HasOne(e => e.User)
                  .WithMany(u => u.GuestbookEntries)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // Project configuration
        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SortOrder);
            entity.HasIndex(e => e.IsFeatured);
            entity.HasIndex(e => e.IsActive);
        });

        // ContactMessage configuration
        modelBuilder.Entity<ContactMessage>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.IsRead);
            entity.HasIndex(e => e.CreatedAt);
        });

        // Seed data
        SeedData(modelBuilder);
    }

    private static void SeedData(ModelBuilder modelBuilder)
    {
        // Seed some sample projects
        modelBuilder.Entity<Project>().HasData(
            new Project
            {
                Id = 1,
                Title = "Portfolio Website",
                Description = "A modern portfolio website built with Angular and .NET Core",
                LongDescription = "This portfolio showcases my skills and projects using modern web technologies.",
                Technologies = "[\"Angular\", \"TypeScript\", \".NET Core\", \"Entity Framework\", \"SQL Server\"]",
                GitHubUrl = "https://github.com/yourusername/portfolio",
                LiveUrl = "https://yourportfolio.com",
                IsFeatured = true,
                IsActive = true,
                SortOrder = 1,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        );
    }
}