namespace Server.DTOs;

public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public UserDto User { get; set; } = null!;
    public DateTime ExpiresAt { get; set; }
}

public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Provider { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class LoginRequestDto
{
    public string Provider { get; set; } = string.Empty; // "google" or "github"
    public string Code { get; set; } = string.Empty;
    public string? RedirectUri { get; set; }
}