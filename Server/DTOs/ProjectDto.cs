using System.ComponentModel.DataAnnotations;

namespace Server.DTOs;

public class ProjectDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? LongDescription { get; set; }
    public string? Image { get; set; }
    public List<string> Technologies { get; set; } = new();
    public string? GitHubUrl { get; set; }
    public string? LiveUrl { get; set; }
    public int SortOrder { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateProjectDto
{
    [Required]
    [StringLength(100)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;
    
    public string? LongDescription { get; set; }
    
    public string? Image { get; set; }
    
    public List<string> Technologies { get; set; } = new();
    
    [Url]
    public string? GitHubUrl { get; set; }
    
    [Url]
    public string? LiveUrl { get; set; }
    
    public int SortOrder { get; set; } = 0;
    
    public bool IsFeatured { get; set; } = false;
    
    public bool IsActive { get; set; } = true;
}

public class UpdateProjectDto : CreateProjectDto
{
    public int Id { get; set; }
}