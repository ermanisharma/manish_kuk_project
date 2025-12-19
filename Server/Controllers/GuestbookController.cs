using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Hubs;
using Server.Models;
using System.Security.Claims;

namespace Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class GuestbookController : ControllerBase
{
    private readonly PortfolioDbContext _context;
    private readonly IHubContext<GuestbookHub> _hubContext;
    private readonly ILogger<GuestbookController> _logger;

    public GuestbookController(
        PortfolioDbContext context,
        IHubContext<GuestbookHub> hubContext,
        ILogger<GuestbookController> logger)
    {
        _context = context;
        _hubContext = hubContext;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<GuestbookEntryDto>>> GetGuestbookEntries(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery] bool includeUnapproved = false)
    {
        try
        {
            var query = _context.GuestbookEntries
                .Include(ge => ge.User)
                .AsQueryable();

            if (!includeUnapproved || !User.Identity!.IsAuthenticated)
                query = query.Where(ge => ge.IsApproved);

            var totalCount = await query.CountAsync();
            var entries = await query
                .OrderByDescending(ge => ge.CreatedAt)
                .Skip((page - 1) * limit)
                .Take(limit)
                .Select(ge => MapToGuestbookEntryDto(ge))
                .ToListAsync();

            Response.Headers.Append("X-Total-Count", totalCount.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Per-Page", limit.ToString());

            return Ok(entries);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get guestbook entries");
            return StatusCode(500, new { message = "Failed to retrieve guestbook entries" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<GuestbookEntryDto>> CreateGuestbookEntry([FromBody] CreateGuestbookEntryDto createDto)
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            int? userId = null;
            
            if (userIdClaim != null && int.TryParse(userIdClaim.Value, out var parsedUserId))
                userId = parsedUserId;

            var entry = new GuestbookEntry
            {
                Name = createDto.Name,
                Message = createDto.Message,
                Email = createDto.Email,
                Website = createDto.Website,
                UserId = userId,
                IsApproved = true,
                CreatedAt = DateTime.UtcNow
            };

            if (userId.HasValue)
            {
                var user = await _context.Users.FindAsync(userId.Value);
                if (user != null)
                {
                    entry.Avatar = user.Avatar;
                    entry.Name = user.Name;
                    entry.Email = user.Email;
                }
            }

            _context.GuestbookEntries.Add(entry);
            await _context.SaveChangesAsync();

            if (entry.UserId.HasValue)
            {
                entry.User = await _context.Users.FindAsync(entry.UserId.Value);
            }

            var entryDto = MapToGuestbookEntryDto(entry);

            if (entry.IsApproved)
            {
                await _hubContext.Clients.Group("Guestbook").SendAsync("NewGuestbookEntry", entryDto);
            }

            return CreatedAtAction(nameof(GetGuestbookEntry), new { id = entry.Id }, entryDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create guestbook entry");
            return StatusCode(500, new { message = "Failed to create guestbook entry" });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<GuestbookEntryDto>> GetGuestbookEntry(int id)
    {
        try
        {
            var entry = await _context.GuestbookEntries
                .Include(ge => ge.User)
                .FirstOrDefaultAsync(ge => ge.Id == id);

            if (entry == null)
                return NotFound(new { message = "Guestbook entry not found" });

            if (!entry.IsApproved && !User.Identity!.IsAuthenticated)
                return NotFound(new { message = "Guestbook entry not found" });

            return Ok(MapToGuestbookEntryDto(entry));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get guestbook entry {Id}", id);
            return StatusCode(500, new { message = "Failed to retrieve guestbook entry" });
        }
    }

    [HttpPut("{id}/approve")]
    [Authorize]
    public async Task<IActionResult> ApproveGuestbookEntry(int id)
    {
        try
        {
            var entry = await _context.GuestbookEntries
                .Include(ge => ge.User)
                .FirstOrDefaultAsync(ge => ge.Id == id);

            if (entry == null)
                return NotFound(new { message = "Guestbook entry not found" });

            entry.IsApproved = true;
            await _context.SaveChangesAsync();

            var entryDto = MapToGuestbookEntryDto(entry);
            await _hubContext.Clients.Group("Guestbook").SendAsync("GuestbookEntryApproved", entryDto);

            return Ok(new { message = "Guestbook entry approved" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to approve guestbook entry {Id}", id);
            return StatusCode(500, new { message = "Failed to approve guestbook entry" });
        }
    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteGuestbookEntry(int id)
    {
        try
        {
            var entry = await _context.GuestbookEntries.FindAsync(id);
            if (entry == null)
                return NotFound(new { message = "Guestbook entry not found" });

            _context.GuestbookEntries.Remove(entry);
            await _context.SaveChangesAsync();

            await _hubContext.Clients.Group("Guestbook").SendAsync("GuestbookEntryDeleted", id);

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete guestbook entry {Id}", id);
            return StatusCode(500, new { message = "Failed to delete guestbook entry" });
        }
    }

    private static GuestbookEntryDto MapToGuestbookEntryDto(GuestbookEntry entry)
    {
        return new GuestbookEntryDto
        {
            Id = entry.Id,
            Name = entry.Name,
            Message = entry.Message,
            Email = entry.Email,
            Website = entry.Website,
            Avatar = entry.Avatar,
            IsApproved = entry.IsApproved,
            CreatedAt = entry.CreatedAt,
            User = entry.User != null ? new UserDto
            {
                Id = entry.User.Id,
                Email = entry.User.Email,
                Name = entry.User.Name,
                Avatar = entry.User.Avatar,
                Provider = entry.User.Provider,
                CreatedAt = entry.User.CreatedAt
            } : null
        };
    }
}