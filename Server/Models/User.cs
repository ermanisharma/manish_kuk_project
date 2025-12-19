using System.ComponentModel.DataAnnotations;

namespace Server.Models;

public class User
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string? Avatar { get; set; }
    
    [Required]
    [StringLength(50)]
    public string Provider { get; set; } = string.Empty; // "google", "github"
    
    [Required]
    [StringLength(100)]
    public string ProviderId { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public ICollection<BlogPost> BlogPosts { get; set; } = new List<BlogPost>();
    public ICollection<GuestbookEntry> GuestbookEntries { get; set; } = new List<GuestbookEntry>();
}