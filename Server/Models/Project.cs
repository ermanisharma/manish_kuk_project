using System.ComponentModel.DataAnnotations;

namespace Server.Models;

public class Project
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;
    
    public string? LongDescription { get; set; }
    
    public string? Image { get; set; }
    
    public string Technologies { get; set; } = string.Empty; // JSON array as string
    
    public string? GitHubUrl { get; set; }
    
    public string? LiveUrl { get; set; }
    
    public int SortOrder { get; set; } = 0;
    
    public bool IsFeatured { get; set; } = false;
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}