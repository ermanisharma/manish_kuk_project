using System.ComponentModel.DataAnnotations;

namespace Server.Models;

public class GuestbookEntry
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [StringLength(500)]
    public string Message { get; set; } = string.Empty;
    
    [StringLength(100)]
    public string? Email { get; set; }
    
    [StringLength(100)]
    public string? Website { get; set; }
    
    public string? Avatar { get; set; }
    
    public bool IsApproved { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Foreign key (nullable for anonymous entries)
    public int? UserId { get; set; }
    public User? User { get; set; }
}