using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using System.Security.Claims;
using System.Text.Json;
using Markdig;

namespace Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BlogController : ControllerBase
{
    private readonly PortfolioDbContext _context;
    private readonly ILogger<BlogController> _logger;

    public BlogController(PortfolioDbContext context, ILogger<BlogController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<BlogPostDto>>> GetBlogPosts(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 10,
        [FromQuery] string? tag = null,
        [FromQuery] bool published = true)
    {
        try
        {
            var query = _context.BlogPosts
                .Include(bp => bp.Author)
                .AsQueryable();

            if (published)
                query = query.Where(bp => bp.IsPublished);

            if (!string.IsNullOrEmpty(tag))
                query = query.Where(bp => bp.Tags.Contains(tag));

            var totalCount = await query.CountAsync();
            var posts = await query
                .OrderByDescending(bp => bp.PublishedAt ?? bp.CreatedAt)
                .Skip((page - 1) * limit)
                .Take(limit)
                .Select(bp => MapToBlogPostDto(bp))
                .ToListAsync();

            Response.Headers.Append("X-Total-Count", totalCount.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Per-Page", limit.ToString());

            return Ok(posts);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get blog posts");
            return StatusCode(500, new { message = "Failed to retrieve blog posts" });
        }
    }

    [HttpGet("{slugOrId}")]
    public async Task<ActionResult<BlogPostDto>> GetBlogPost(string slugOrId)
    {
        try
        {
            BlogPost? post = null;

            if (int.TryParse(slugOrId, out var id))
            {
                post = await _context.BlogPosts
                    .Include(bp => bp.Author)
                    .FirstOrDefaultAsync(bp => bp.Id == id);
            }

            if (post == null)
            {
                post = await _context.BlogPosts
                    .Include(bp => bp.Author)
                    .FirstOrDefaultAsync(bp => bp.Slug == slugOrId);
            }

            if (post == null)
                return NotFound(new { message = "Blog post not found" });

            if (!post.IsPublished && !User.Identity!.IsAuthenticated)
                return NotFound(new { message = "Blog post not found" });

            post.ViewCount++;
            await _context.SaveChangesAsync();

            return Ok(MapToBlogPostDto(post));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get blog post {SlugOrId}", slugOrId);
            return StatusCode(500, new { message = "Failed to retrieve blog post" });
        }
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<BlogPostDto>> CreateBlogPost([FromBody] CreateBlogPostDto createDto)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            var author = await _context.Users.FindAsync(userId);
            if (author == null)
                return Unauthorized();

            var slug = GenerateSlug(createDto.Title);
            
            var existingSlug = await _context.BlogPosts.AnyAsync(bp => bp.Slug == slug);
            if (existingSlug)
                slug = $"{slug}-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";

            var post = new BlogPost
            {
                Title = createDto.Title,
                Slug = slug,
                Excerpt = createDto.Excerpt,
                Content = createDto.Content,
                FeaturedImage = createDto.FeaturedImage,
                Tags = JsonSerializer.Serialize(createDto.Tags),
                IsPublished = createDto.IsPublished,
                AuthorId = userId,
                MetaTitle = createDto.MetaTitle,
                MetaDescription = createDto.MetaDescription,
                OgImage = createDto.OgImage,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            if (createDto.IsPublished)
                post.PublishedAt = DateTime.UtcNow;

            _context.BlogPosts.Add(post);
            await _context.SaveChangesAsync();

            post.Author = author;
            return CreatedAtAction(nameof(GetBlogPost), new { slugOrId = post.Slug }, MapToBlogPostDto(post));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create blog post");
            return StatusCode(500, new { message = "Failed to create blog post" });
        }
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<ActionResult<BlogPostDto>> UpdateBlogPost(int id, [FromBody] UpdateBlogPostDto updateDto)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            var post = await _context.BlogPosts
                .Include(bp => bp.Author)
                .FirstOrDefaultAsync(bp => bp.Id == id);

            if (post == null)
                return NotFound(new { message = "Blog post not found" });

            if (post.AuthorId != userId)
                return Forbid();

            var wasPublished = post.IsPublished;

            post.Title = updateDto.Title;
            post.Excerpt = updateDto.Excerpt;
            post.Content = updateDto.Content;
            post.FeaturedImage = updateDto.FeaturedImage;
            post.Tags = JsonSerializer.Serialize(updateDto.Tags);
            post.IsPublished = updateDto.IsPublished;
            post.MetaTitle = updateDto.MetaTitle;
            post.MetaDescription = updateDto.MetaDescription;
            post.OgImage = updateDto.OgImage;
            post.UpdatedAt = DateTime.UtcNow;

            var newSlug = GenerateSlug(updateDto.Title);
            if (post.Slug != newSlug)
            {
                var existingSlug = await _context.BlogPosts.AnyAsync(bp => bp.Slug == newSlug && bp.Id != id);
                if (!existingSlug)
                    post.Slug = newSlug;
            }

            if (!wasPublished && updateDto.IsPublished)
                post.PublishedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(MapToBlogPostDto(post));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to update blog post {Id}", id);
            return StatusCode(500, new { message = "Failed to update blog post" });
        }
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteBlogPost(int id)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                return Unauthorized();

            var post = await _context.BlogPosts.FindAsync(id);
            if (post == null)
                return NotFound(new { message = "Blog post not found" });

            if (post.AuthorId != userId)
                return Forbid();

            _context.BlogPosts.Remove(post);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete blog post {Id}", id);
            return StatusCode(500, new { message = "Failed to delete blog post" });
        }
    }

    [HttpPost("{id}/increment-view")]
    public async Task<IActionResult> IncrementViewCount(int id)
    {
        try
        {
            var post = await _context.BlogPosts.FindAsync(id);
            if (post == null)
                return NotFound();

            post.ViewCount++;
            await _context.SaveChangesAsync();

            return Ok(new { viewCount = post.ViewCount });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to increment view count for blog post {Id}", id);
            return StatusCode(500, new { message = "Failed to update view count" });
        }
    }

    [HttpPost("render-markdown")]
    public IActionResult RenderMarkdown([FromBody] MarkdownRequest request)
    {
        try
        {
            var pipeline = new MarkdownPipelineBuilder()
                .UseAdvancedExtensions()
                .UseEmojiAndSmiley()
                .Build();

            var html = Markdown.ToHtml(request.Markdown, pipeline);
            return Ok(new { html });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to render markdown");
            return StatusCode(500, new { message = "Failed to render markdown" });
        }
    }

    private static BlogPostDto MapToBlogPostDto(BlogPost post)
    {
        return new BlogPostDto
        {
            Id = post.Id,
            Title = post.Title,
            Slug = post.Slug,
            Excerpt = post.Excerpt,
            Content = post.Content,
            FeaturedImage = post.FeaturedImage,
            Tags = string.IsNullOrEmpty(post.Tags) ? new List<string>() : JsonSerializer.Deserialize<List<string>>(post.Tags) ?? new List<string>(),
            IsPublished = post.IsPublished,
            ViewCount = post.ViewCount,
            CreatedAt = post.CreatedAt,
            UpdatedAt = post.UpdatedAt,
            PublishedAt = post.PublishedAt,
            Author = new UserDto
            {
                Id = post.Author.Id,
                Email = post.Author.Email,
                Name = post.Author.Name,
                Avatar = post.Author.Avatar,
                Provider = post.Author.Provider,
                CreatedAt = post.Author.CreatedAt
            },
            MetaTitle = post.MetaTitle,
            MetaDescription = post.MetaDescription,
            OgImage = post.OgImage
        };
    }

    private static string GenerateSlug(string title)
    {
        return title.ToLowerInvariant()
            .Replace(" ", "-")
            .Replace(".", "")
            .Replace(",", "")
            .Replace("!", "")
            .Replace("?", "")
            .Replace(":", "")
            .Replace(";", "")
            .Replace("'", "")
            .Replace("\"", "")
            .Replace("&", "and");
    }
}

public class MarkdownRequest
{
    public string Markdown { get; set; } = string.Empty;
}