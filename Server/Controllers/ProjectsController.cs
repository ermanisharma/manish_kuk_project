using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using System.Text.Json;

namespace Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly PortfolioDbContext _context;
    private readonly ILogger<ProjectsController> _logger;

    public ProjectsController(PortfolioDbContext context, ILogger<ProjectsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProjectDto>>> GetProjects(
        [FromQuery] bool featuredOnly = false,
        [FromQuery] bool activeOnly = true)
    {
        try
        {
            var query = _context.Projects.AsQueryable();

            if (activeOnly)
                query = query.Where(p => p.IsActive);

            if (featuredOnly)
                query = query.Where(p => p.IsFeatured);

            var projects = await query
                .OrderBy(p => p.SortOrder)
                .ThenByDescending(p => p.CreatedAt)
                .Select(p => MapToProjectDto(p))
                .ToListAsync();

            return Ok(projects);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get projects");
            return StatusCode(500, new { message = "Failed to retrieve projects" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> GetProject(int id)
    {
        try
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return NotFound(new { message = "Project not found" });

            return Ok(MapToProjectDto(project));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get project {Id}", id);
            return StatusCode(500, new { message = "Failed to retrieve project" });
        }
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<ProjectDto>> CreateProject([FromBody] CreateProjectDto createDto)
    {
        try
        {
            var project = new Project
            {
                Title = createDto.Title,
                Description = createDto.Description,
                LongDescription = createDto.LongDescription,
                Image = createDto.Image,
                Technologies = JsonSerializer.Serialize(createDto.Technologies),
                GitHubUrl = createDto.GitHubUrl,
                LiveUrl = createDto.LiveUrl,
                SortOrder = createDto.SortOrder,
                IsFeatured = createDto.IsFeatured,
                IsActive = createDto.IsActive,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Projects.Add(project);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetProject), new { id = project.Id }, MapToProjectDto(project));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create project");
            return StatusCode(500, new { message = "Failed to create project" });
        }
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<ActionResult<ProjectDto>> UpdateProject(int id, [FromBody] UpdateProjectDto updateDto)
    {
        try
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return NotFound(new { message = "Project not found" });

            project.Title = updateDto.Title;
            project.Description = updateDto.Description;
            project.LongDescription = updateDto.LongDescription;
            project.Image = updateDto.Image;
            project.Technologies = JsonSerializer.Serialize(updateDto.Technologies);
            project.GitHubUrl = updateDto.GitHubUrl;
            project.LiveUrl = updateDto.LiveUrl;
            project.SortOrder = updateDto.SortOrder;
            project.IsFeatured = updateDto.IsFeatured;
            project.IsActive = updateDto.IsActive;
            project.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(MapToProjectDto(project));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to update project {Id}", id);
            return StatusCode(500, new { message = "Failed to update project" });
        }
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteProject(int id)
    {
        try
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return NotFound(new { message = "Project not found" });

            _context.Projects.Remove(project);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete project {Id}", id);
            return StatusCode(500, new { message = "Failed to delete project" });
        }
    }

    [HttpPut("{id}/reorder")]
    [Authorize]
    public async Task<IActionResult> ReorderProject(int id, [FromBody] ReorderProjectDto reorderDto)
    {
        try
        {
            var project = await _context.Projects.FindAsync(id);
            if (project == null)
                return NotFound(new { message = "Project not found" });

            project.SortOrder = reorderDto.SortOrder;
            project.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Project reordered successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to reorder project {Id}", id);
            return StatusCode(500, new { message = "Failed to reorder project" });
        }
    }

    private static ProjectDto MapToProjectDto(Project project)
    {
        return new ProjectDto
        {
            Id = project.Id,
            Title = project.Title,
            Description = project.Description,
            LongDescription = project.LongDescription,
            Image = project.Image,
            Technologies = string.IsNullOrEmpty(project.Technologies) 
                ? new List<string>() 
                : JsonSerializer.Deserialize<List<string>>(project.Technologies) ?? new List<string>(),
            GitHubUrl = project.GitHubUrl,
            LiveUrl = project.LiveUrl,
            SortOrder = project.SortOrder,
            IsFeatured = project.IsFeatured,
            IsActive = project.IsActive,
            CreatedAt = project.CreatedAt,
            UpdatedAt = project.UpdatedAt
        };
    }
}

public class ReorderProjectDto
{
    public int SortOrder { get; set; }
}