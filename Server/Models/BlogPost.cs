using System.ComponentModel.DataAnnotations;

namespace Server.Models;

public class BlogPost
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [Required]
    [StringLength(250)]
    public string Slug { get; set; } = string.Empty;
    
    [StringLength(300)]
    public string? Excerpt { get; set; }
    
    [Required]
    public string Content { get; set; } = string.Empty;
    
    public string? FeaturedImage { get; set; }
    
    public string Tags { get; set; } = string.Empty; // JSON array as string
    
    public bool IsPublished { get; set; } = false;
    
    public int ViewCount { get; set; } = 0;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? PublishedAt { get; set; }
    
    // Foreign key
    public int AuthorId { get; set; }
    public User Author { get; set; } = null!;
    
    // SEO fields
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? OgImage { get; set; }
}