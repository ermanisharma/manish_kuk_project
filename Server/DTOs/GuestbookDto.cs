using System.ComponentModel.DataAnnotations;

namespace Server.DTOs;

public class GuestbookEntryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Website { get; set; }
    public string? Avatar { get; set; }
    public bool IsApproved { get; set; }
    public DateTime CreatedAt { get; set; }
    public UserDto? User { get; set; }
}

public class CreateGuestbookEntryDto
{
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [StringLength(500)]
    public string Message { get; set; } = string.Empty;
    
    [EmailAddress]
    [StringLength(100)]
    public string? Email { get; set; }
    
    [Url]
    [StringLength(100)]
    public string? Website { get; set; }
}

public class ContactMessageDto
{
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
}