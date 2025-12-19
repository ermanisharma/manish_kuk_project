using System.ComponentModel.DataAnnotations;

namespace Server.DTOs;

public class BlogPostDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Excerpt { get; set; }
    public string Content { get; set; } = string.Empty;
    public string? FeaturedImage { get; set; }
    public List<string> Tags { get; set; } = new();
    public bool IsPublished { get; set; }
    public int ViewCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? PublishedAt { get; set; }
    public UserDto Author { get; set; } = null!;
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? OgImage { get; set; }
}

public class CreateBlogPostDto
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [StringLength(300)]
    public string? Excerpt { get; set; }
    
    [Required]
    public string Content { get; set; } = string.Empty;
    
    public string? FeaturedImage { get; set; }
    
    public List<string> Tags { get; set; } = new();
    
    public bool IsPublished { get; set; } = false;
    
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? OgImage { get; set; }
}

public class UpdateBlogPostDto : CreateBlogPostDto
{
    public int Id { get; set; }
}