using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Server.Models;
using Server.DTOs;
using Server.Data;
using Microsoft.EntityFrameworkCore;

namespace Server.Services;

public interface IAuthService
{
    Task<AuthResponseDto> LoginWithProviderAsync(LoginRequestDto request);
    Task<AuthResponseDto> RefreshTokenAsync(string token);
    Task<UserDto?> GetUserFromTokenAsync(string token);
    string GenerateJwtToken(User user);
}

public class AuthService : IAuthService
{
    private readonly PortfolioDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;

    public AuthService(
        PortfolioDbContext context, 
        IConfiguration configuration,
        IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<AuthResponseDto> LoginWithProviderAsync(LoginRequestDto request)
    {
        User user;

        switch (request.Provider.ToLower())
        {
            case "github":
                user = await AuthenticateWithGitHubAsync(request.Code);
                break;
            case "google":
                user = await AuthenticateWithGoogleAsync(request.Code, request.RedirectUri);
                break;
            default:
                throw new ArgumentException("Invalid provider");
        }

        var token = GenerateJwtToken(user);
        var expiresAt = DateTime.UtcNow.AddHours(24);

        return new AuthResponseDto
        {
            Token = token,
            User = MapToUserDto(user),
            ExpiresAt = expiresAt
        };
    }

    private async Task<User> AuthenticateWithGitHubAsync(string code)
    {
        var httpClient = _httpClientFactory.CreateClient();
        
        var tokenRequest = new
        {
            client_id = _configuration["GitHub:ClientId"],
            client_secret = _configuration["GitHub:ClientSecret"],
            code = code
        };

        var tokenResponse = await httpClient.PostAsJsonAsync(
            "https://github.com/login/oauth/access_token", 
            tokenRequest);
        
        var tokenContent = await tokenResponse.Content.ReadAsStringAsync();
        var accessToken = ExtractAccessTokenFromGitHubResponse(tokenContent);

        httpClient.DefaultRequestHeaders.Authorization = 
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);
        
        var userResponse = await httpClient.GetAsync("https://api.github.com/user");
        var userJson = await userResponse.Content.ReadAsStringAsync();
        var githubUser = JsonSerializer.Deserialize<JsonElement>(userJson);

        var email = githubUser.GetProperty("email").GetString() ?? 
                   await GetGitHubUserEmailAsync(httpClient);
        var name = githubUser.GetProperty("name").GetString() ?? 
                  githubUser.GetProperty("login").GetString() ?? "Unknown";
        var avatar = githubUser.GetProperty("avatar_url").GetString();
        var providerId = githubUser.GetProperty("id").GetInt32().ToString();

        return await GetOrCreateUserAsync(email!, name, avatar, "github", providerId);
    }

    private async Task<User> AuthenticateWithGoogleAsync(string code, string? redirectUri)
    {
        var httpClient = _httpClientFactory.CreateClient();
        
        var tokenRequest = new Dictionary<string, string>
        {
            {"client_id", _configuration["Google:ClientId"]!},
            {"client_secret", _configuration["Google:ClientSecret"]!},
            {"code", code},
            {"grant_type", "authorization_code"},
            {"redirect_uri", redirectUri ?? "postmessage"}
        };

        var tokenResponse = await httpClient.PostAsync(
            "https://oauth2.googleapis.com/token",
            new FormUrlEncodedContent(tokenRequest));
        
        var tokenJson = await tokenResponse.Content.ReadAsStringAsync();
        var tokenData = JsonSerializer.Deserialize<JsonElement>(tokenJson);
        var accessToken = tokenData.GetProperty("access_token").GetString();

        var userResponse = await httpClient.GetAsync(
            $"https://www.googleapis.com/oauth2/v2/userinfo?access_token={accessToken}");
        var userJson = await userResponse.Content.ReadAsStringAsync();
        var googleUser = JsonSerializer.Deserialize<JsonElement>(userJson);

        var email = googleUser.GetProperty("email").GetString()!;
        var name = googleUser.GetProperty("name").GetString()!;
        var avatar = googleUser.GetProperty("picture").GetString();
        var providerId = googleUser.GetProperty("id").GetString()!;

        return await GetOrCreateUserAsync(email, name, avatar, "google", providerId);
    }

    private async Task<string> GetGitHubUserEmailAsync(HttpClient httpClient)
    {
        var emailResponse = await httpClient.GetAsync("https://api.github.com/user/emails");
        var emailJson = await emailResponse.Content.ReadAsStringAsync();
        var emails = JsonSerializer.Deserialize<JsonElement[]>(emailJson);
        
        var primaryEmail = emails?.FirstOrDefault(e => 
            e.GetProperty("primary").GetBoolean() && 
            e.GetProperty("verified").GetBoolean()) ?? default;
        
        return primaryEmail.GetProperty("email").GetString() ?? "unknown@github.com";
    }

    private string ExtractAccessTokenFromGitHubResponse(string response)
    {
        var pairs = response.Split('&');
        var tokenPair = pairs.FirstOrDefault(p => p.StartsWith("access_token="));
        return tokenPair?.Split('=')[1] ?? throw new InvalidOperationException("Access token not found");
    }

    private async Task<User> GetOrCreateUserAsync(string email, string name, string? avatar, string provider, string providerId)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Provider == provider && u.ProviderId == providerId);

        if (user == null)
        {
            user = new User
            {
                Email = email,
                Name = name,
                Avatar = avatar,
                Provider = provider,
                ProviderId = providerId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
        }
        else
        {
            user.Email = email;
            user.Name = name;
            user.Avatar = avatar;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return user;
    }

    public string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Secret"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim("provider", user.Provider)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(string token)
    {
        var user = await GetUserFromTokenAsync(token);
        if (user == null)
            throw new UnauthorizedAccessException("Invalid token");

        var userEntity = await _context.Users.FindAsync(user.Id);
        if (userEntity == null)
            throw new UnauthorizedAccessException("User not found");

        var newToken = GenerateJwtToken(userEntity);
        var expiresAt = DateTime.UtcNow.AddHours(24);

        return new AuthResponseDto
        {
            Token = newToken,
            User = user,
            ExpiresAt = expiresAt
        };
    }

    public async Task<UserDto?> GetUserFromTokenAsync(string token)
    {
        try
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_configuration["Jwt:Secret"]!);
            
            var validationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = _configuration["Jwt:Issuer"],
                ValidateAudience = true,
                ValidAudience = _configuration["Jwt:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };

            var principal = tokenHandler.ValidateToken(token, validationParameters, out _);
            var userIdClaim = principal.FindFirst(ClaimTypes.NameIdentifier);
            
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                return null;

            var user = await _context.Users.FindAsync(userId);
            return user == null ? null : MapToUserDto(user);
        }
        catch
        {
            return null;
        }
    }

    private static UserDto MapToUserDto(User user)
    {
        return new UserDto
        {
            Id = user.Id,
            Email = user.Email,
            Name = user.Name,
            Avatar = user.Avatar,
            Provider = user.Provider,
            CreatedAt = user.CreatedAt
        };
    }
}