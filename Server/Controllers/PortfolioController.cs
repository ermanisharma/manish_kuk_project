using Microsoft.AspNetCore.Mvc;
using Server.Data;
using Microsoft.EntityFrameworkCore;

namespace Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PortfolioController : ControllerBase
{
    private readonly PortfolioDbContext _context;
    private readonly ILogger<PortfolioController> _logger;

    public PortfolioController(PortfolioDbContext context, ILogger<PortfolioController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet("stats")]
    public async Task<ActionResult<PortfolioStatsDto>> GetPortfolioStats()
    {
        try
        {
            var stats = new PortfolioStatsDto
            {
                TotalProjects = await _context.Projects.CountAsync(p => p.IsActive),
                FeaturedProjects = await _context.Projects.CountAsync(p => p.IsActive && p.IsFeatured),
                TotalBlogPosts = await _context.BlogPosts.CountAsync(bp => bp.IsPublished),
                TotalBlogViews = await _context.BlogPosts.Where(bp => bp.IsPublished).SumAsync(bp => bp.ViewCount),
                TotalGuestbookEntries = await _context.GuestbookEntries.CountAsync(ge => ge.IsApproved),
                TotalUsers = await _context.Users.CountAsync(),
                ContactMessages = await _context.ContactMessages.CountAsync(),
                UnreadMessages = await _context.ContactMessages.CountAsync(cm => !cm.IsRead)
            };

            return Ok(stats);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get portfolio stats");
            return StatusCode(500, new { message = "Failed to retrieve portfolio statistics" });
        }
    }

    [HttpGet("seo-data")]
    public async Task<ActionResult<SeoDataDto>> GetSeoData([FromQuery] string path = "/")
    {
        try
        {
            var seoData = new SeoDataDto
            {
                Title = "Portfolio - Full Stack Developer",
                Description = "Professional portfolio showcasing modern web development projects and skills",
                Keywords = "web development, full stack, angular, .net core, portfolio, software engineer",
                Author = "Portfolio Owner",
                OgTitle = "Portfolio - Full Stack Developer",
                OgDescription = "Professional portfolio showcasing modern web development projects and skills",
                OgImage = "/assets/profile-lg.jpg",
                OgUrl = $"https://yourportfolio.com{path}",
                TwitterCard = "summary_large_image",
                TwitterTitle = "Portfolio - Full Stack Developer",
                TwitterDescription = "Professional portfolio showcasing modern web development projects and skills",
                TwitterImage = "/assets/profile-lg.jpg"
            };

            switch (path.ToLower())
            {
                case "/about":
                    seoData.Title = "About Me - Portfolio";
                    seoData.Description = "Learn more about my background, skills, and experience in web development";
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    break;

                case "/projects":
                    seoData.Title = "Projects - Portfolio";
                    seoData.Description = "Explore my web development projects and technical implementations";
                    seoData.Keywords = "projects, web development, angular, .net core, portfolio examples";
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    break;

                case "/blog":
                    seoData.Title = "Blog - Portfolio";
                    seoData.Description = "Technical articles and insights about web development and programming";
                    seoData.Keywords = "blog, web development, programming, technical articles, tutorials";
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    break;

                case "/contact":
                    seoData.Title = "Contact - Portfolio";
                    seoData.Description = "Get in touch for collaboration opportunities or project inquiries";
                    seoData.Keywords = "contact, hire, freelance, web developer, collaboration";
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    break;

                case "/guestbook":
                    seoData.Title = "Guestbook - Portfolio";
                    seoData.Description = "Leave a message and connect with other visitors";
                    seoData.Keywords = "guestbook, messages, community, portfolio visitors";
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    break;
            }

            if (path.StartsWith("/blog/") && path.Length > 6)
            {
                var slug = path.Substring(6);
                var blogPost = await _context.BlogPosts
                    .Include(bp => bp.Author)
                    .FirstOrDefaultAsync(bp => bp.Slug == slug && bp.IsPublished);

                if (blogPost != null)
                {
                    seoData.Title = blogPost.MetaTitle ?? $"{blogPost.Title} - Portfolio Blog";
                    seoData.Description = blogPost.MetaDescription ?? blogPost.Excerpt ?? blogPost.Title;
                    seoData.Keywords = $"blog, {string.Join(", ", System.Text.Json.JsonSerializer.Deserialize<string[]>(blogPost.Tags) ?? Array.Empty<string>())}";
                    seoData.Author = blogPost.Author.Name;
                    seoData.OgTitle = seoData.Title;
                    seoData.OgDescription = seoData.Description;
                    seoData.OgImage = blogPost.OgImage ?? blogPost.FeaturedImage ?? "/assets/profile-lg.jpg";
                    seoData.TwitterTitle = seoData.Title;
                    seoData.TwitterDescription = seoData.Description;
                    seoData.TwitterImage = seoData.OgImage;
                    seoData.PublishedTime = blogPost.PublishedAt?.ToString("yyyy-MM-ddTHH:mm:ssZ");
                    seoData.ModifiedTime = blogPost.UpdatedAt.ToString("yyyy-MM-ddTHH:mm:ssZ");
                }
            }

            return Ok(seoData);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get SEO data for path {Path}", path);
            return StatusCode(500, new { message = "Failed to retrieve SEO data" });
        }
    }

    [HttpGet("structured-data")]
    public async Task<ActionResult<object>> GetStructuredData([FromQuery] string path = "/")
    {
        try
        {
            var baseStructuredData = new
            {
                context = "https://schema.org",
                type = "Person",
                name = "Portfolio Owner",
                jobTitle = "Full Stack Developer",
                description = "Professional web developer specializing in modern web technologies",
                url = "https://yourportfolio.com",
                image = "https://yourportfolio.com/assets/profile-lg.jpg",
                sameAs = new[]
                {
                    "https://github.com/yourusername",
                    "https://linkedin.com/in/yourusername",
                    "https://twitter.com/yourusername"
                },
                knowsAbout = new[]
                {
                    "Web Development",
                    "Angular",
                    ".NET Core",
                    "TypeScript",
                    "JavaScript",
                    "C#",
                    "SQL Server",
                    "Entity Framework"
                }
            };

            if (path.StartsWith("/blog/") && path.Length > 6)
            {
                var slug = path.Substring(6);
                var blogPost = await _context.BlogPosts
                    .Include(bp => bp.Author)
                    .FirstOrDefaultAsync(bp => bp.Slug == slug && bp.IsPublished);

                if (blogPost != null)
                {
                    var articleStructuredData = new
                    {
                        context = "https://schema.org",
                        type = "BlogPosting",
                        headline = blogPost.Title,
                        description = blogPost.Excerpt ?? "",
                        image = blogPost.FeaturedImage ?? "/assets/profile-lg.jpg",
                        author = new
                        {
                            type = "Person",
                            name = blogPost.Author.Name,
                            image = blogPost.Author.Avatar
                        },
                        publisher = new
                        {
                            type = "Organization",
                            name = "Portfolio",
                            logo = new
                            {
                                type = "ImageObject",
                                url = "/assets/Logo.svg"
                            }
                        },
                        datePublished = blogPost.PublishedAt?.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                        dateModified = blogPost.UpdatedAt.ToString("yyyy-MM-ddTHH:mm:ssZ"),
                        mainEntityOfPage = new
                        {
                            type = "WebPage",
                            id = $"https://yourportfolio.com{path}"
                        },
                        keywords = System.Text.Json.JsonSerializer.Deserialize<string[]>(blogPost.Tags) ?? Array.Empty<string>()
                    };

                    return Ok(articleStructuredData);
                }
            }

            return Ok(baseStructuredData);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get structured data for path {Path}", path);
            return StatusCode(500, new { message = "Failed to retrieve structured data" });
        }
    }

    [HttpGet("sitemap")]
    public async Task<IActionResult> GetSitemap()
    {
        try
        {
            var sitemapUrls = new List<SitemapUrlDto>
            {
                new() { Url = "https://yourportfolio.com/", LastModified = DateTime.UtcNow, ChangeFrequency = "weekly", Priority = 1.0 },
                new() { Url = "https://yourportfolio.com/about", LastModified = DateTime.UtcNow, ChangeFrequency = "monthly", Priority = 0.8 },
                new() { Url = "https://yourportfolio.com/projects", LastModified = DateTime.UtcNow, ChangeFrequency = "weekly", Priority = 0.9 },
                new() { Url = "https://yourportfolio.com/blog", LastModified = DateTime.UtcNow, ChangeFrequency = "weekly", Priority = 0.8 },
                new() { Url = "https://yourportfolio.com/contact", LastModified = DateTime.UtcNow, ChangeFrequency = "monthly", Priority = 0.7 },
                new() { Url = "https://yourportfolio.com/guestbook", LastModified = DateTime.UtcNow, ChangeFrequency = "daily", Priority = 0.6 }
            };

            var blogPosts = await _context.BlogPosts
                .Where(bp => bp.IsPublished)
                .Select(bp => new { bp.Slug, bp.UpdatedAt })
                .ToListAsync();

            foreach (var post in blogPosts)
            {
                sitemapUrls.Add(new SitemapUrlDto
                {
                    Url = $"https://yourportfolio.com/blog/{post.Slug}",
                    LastModified = post.UpdatedAt,
                    ChangeFrequency = "monthly",
                    Priority = 0.6
                });
            }

            return Ok(sitemapUrls);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to generate sitemap");
            return StatusCode(500, new { message = "Failed to generate sitemap" });
        }
    }
}

public class PortfolioStatsDto
{
    public int TotalProjects { get; set; }
    public int FeaturedProjects { get; set; }
    public int TotalBlogPosts { get; set; }
    public int TotalBlogViews { get; set; }
    public int TotalGuestbookEntries { get; set; }
    public int TotalUsers { get; set; }
    public int ContactMessages { get; set; }
    public int UnreadMessages { get; set; }
}

public class SeoDataDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Keywords { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public string OgTitle { get; set; } = string.Empty;
    public string OgDescription { get; set; } = string.Empty;
    public string OgImage { get; set; } = string.Empty;
    public string OgUrl { get; set; } = string.Empty;
    public string TwitterCard { get; set; } = string.Empty;
    public string TwitterTitle { get; set; } = string.Empty;
    public string TwitterDescription { get; set; } = string.Empty;
    public string TwitterImage { get; set; } = string.Empty;
    public string? PublishedTime { get; set; }
    public string? ModifiedTime { get; set; }
}

public class SitemapUrlDto
{
    public string Url { get; set; } = string.Empty;
    public DateTime LastModified { get; set; }
    public string ChangeFrequency { get; set; } = string.Empty;
    public double Priority { get; set; }
}