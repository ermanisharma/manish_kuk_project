using System.ComponentModel.DataAnnotations;

namespace Server.Models;

public class ContactMessage
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [EmailAddress]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;
    
    [StringLength(200)]
    public string? Subject { get; set; }
    
    [Required]
    [StringLength(1000)]
    public string Message { get; set; } = string.Empty;
    
    public bool IsRead { get; set; } = false;
    
    public bool IsReplied { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public string? IpAddress { get; set; }
    
    public string? UserAgent { get; set; }
}