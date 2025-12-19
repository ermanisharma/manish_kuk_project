using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.DTOs;
using Server.Models;
using Server.Services;

namespace Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContactController : ControllerBase
{
    private readonly PortfolioDbContext _context;
    private readonly IEmailService _emailService;
    private readonly ILogger<ContactController> _logger;

    public ContactController(
        PortfolioDbContext context,
        IEmailService emailService,
        ILogger<ContactController> logger)
    {
        _context = context;
        _emailService = emailService;
        _logger = logger;
    }

    [HttpPost]
    public async Task<IActionResult> SendContactMessage([FromBody] ContactMessageDto contactDto)
    {
        try
        {
            var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();
            var userAgent = Request.Headers.UserAgent.ToString();
            var contactMessage = new ContactMessage
            {
                Name = contactDto.Name,
                Email = contactDto.Email,
                Subject = contactDto.Subject ?? "Portfolio Contact",
                Message = contactDto.Message,
                IpAddress = ipAddress,
                UserAgent = userAgent,
                CreatedAt = DateTime.UtcNow
            };

            _context.ContactMessages.Add(contactMessage);
            await _context.SaveChangesAsync();

            try
            {
                await _emailService.SendContactEmailAsync(
                    contactDto.Name,
                    contactDto.Email,
                    contactDto.Subject ?? "Portfolio Contact",
                    contactDto.Message);
            }
            catch (Exception emailEx)
            {
                _logger.LogWarning(emailEx, "Failed to send contact email notification");
            }

            return Ok(new { message = "Message sent successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send contact message");
            return StatusCode(500, new { message = "Failed to send message" });
        }
    }

    [HttpGet("messages")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<ContactMessageListDto>>> GetContactMessages(
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        [FromQuery] bool unreadOnly = false)
    {
        try
        {
            var query = _context.ContactMessages.AsQueryable();

            if (unreadOnly)
                query = query.Where(cm => !cm.IsRead);

            var totalCount = await query.CountAsync();
            var messages = await query
                .OrderByDescending(cm => cm.CreatedAt)
                .Skip((page - 1) * limit)
                .Take(limit)
                .Select(cm => new ContactMessageListDto
                {
                    Id = cm.Id,
                    Name = cm.Name,
                    Email = cm.Email,
                    Subject = cm.Subject,
                    IsRead = cm.IsRead,
                    IsReplied = cm.IsReplied,
                    CreatedAt = cm.CreatedAt
                })
                .ToListAsync();

            Response.Headers.Append("X-Total-Count", totalCount.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Per-Page", limit.ToString());

            return Ok(messages);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get contact messages");
            return StatusCode(500, new { message = "Failed to retrieve contact messages" });
        }
    }

    [HttpGet("messages/{id}")]
    [Authorize]
    public async Task<ActionResult<ContactMessageDetailDto>> GetContactMessage(int id)
    {
        try
        {
            var message = await _context.ContactMessages.FindAsync(id);
            if (message == null)
                return NotFound(new { message = "Contact message not found" });

            if (!message.IsRead)
            {
                message.IsRead = true;
                await _context.SaveChangesAsync();
            }

            var messageDto = new ContactMessageDetailDto
            {
                Id = message.Id,
                Name = message.Name,
                Email = message.Email,
                Subject = message.Subject,
                Message = message.Message,
                IsRead = message.IsRead,
                IsReplied = message.IsReplied,
                CreatedAt = message.CreatedAt,
                IpAddress = message.IpAddress,
                UserAgent = message.UserAgent
            };

            return Ok(messageDto);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to get contact message {Id}", id);
            return StatusCode(500, new { message = "Failed to retrieve contact message" });
        }
    }

    [HttpPut("messages/{id}/mark-replied")]
    [Authorize]
    public async Task<IActionResult> MarkAsReplied(int id)
    {
        try
        {
            var message = await _context.ContactMessages.FindAsync(id);
            if (message == null)
                return NotFound(new { message = "Contact message not found" });

            message.IsReplied = true;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Message marked as replied" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to mark contact message as replied {Id}", id);
            return StatusCode(500, new { message = "Failed to update message" });
        }
    }

    [HttpDelete("messages/{id}")]
    [Authorize]
    public async Task<IActionResult> DeleteContactMessage(int id)
    {
        try
        {
            var message = await _context.ContactMessages.FindAsync(id);
            if (message == null)
                return NotFound(new { message = "Contact message not found" });

            _context.ContactMessages.Remove(message);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to delete contact message {Id}", id);
            return StatusCode(500, new { message = "Failed to delete message" });
        }
    }
}

public class ContactMessageListDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Subject { get; set; }
    public bool IsRead { get; set; }
    public bool IsReplied { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ContactMessageDetailDto : ContactMessageListDto
{
    public string Message { get; set; } = string.Empty;
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
}