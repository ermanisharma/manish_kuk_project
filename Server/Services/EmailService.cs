using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Server.Services;

public interface IEmailService
{
    Task SendContactEmailAsync(string name, string email, string subject, string message);
    Task SendWelcomeEmailAsync(string toEmail, string name);
    Task SendBlogNotificationAsync(string toEmail, string blogTitle, string blogUrl);
}

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendContactEmailAsync(string name, string email, string subject, string message)
    {
        try
        {
            var emailMessage = new MimeMessage();
            emailMessage.From.Add(new MailboxAddress("Portfolio Contact", _configuration["Email:FromEmail"]));
            emailMessage.To.Add(new MailboxAddress("Portfolio Owner", _configuration["Email:ToEmail"]));
            emailMessage.Subject = $"Contact Form: {subject}";

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = $@"
                    <h2>New Contact Form Submission</h2>
                    <p><strong>Name:</strong> {name}</p>
                    <p><strong>Email:</strong> {email}</p>
                    <p><strong>Subject:</strong> {subject}</p>
                    <p><strong>Message:</strong></p>
                    <p>{message.Replace("\n", "<br>")}</p>
                    <hr>
                    <p><small>Sent from your portfolio website at {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC</small></p>
                ",
                TextBody = $@"
                    New Contact Form Submission
                    
                    Name: {name}
                    Email: {email}
                    Subject: {subject}
                    
                    Message:
                    {message}
                    
                    Sent from your portfolio website at {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC
                "
            };

            emailMessage.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(_configuration["Email:SmtpHost"], 
                int.Parse(_configuration["Email:SmtpPort"]!), SecureSocketOptions.StartTls);
            
            await client.AuthenticateAsync(_configuration["Email:Username"], _configuration["Email:Password"]);
            await client.SendAsync(emailMessage);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Contact email sent successfully from {Email}", email);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send contact email from {Email}", email);
            throw;
        }
    }

    public async Task SendWelcomeEmailAsync(string toEmail, string name)
    {
        try
        {
            var emailMessage = new MimeMessage();
            emailMessage.From.Add(new MailboxAddress("Portfolio", _configuration["Email:FromEmail"]));
            emailMessage.To.Add(new MailboxAddress(name, toEmail));
            emailMessage.Subject = "Welcome to My Portfolio!";

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = $@"
                    <h2>Welcome {name}!</h2>
                    <p>Thank you for visiting my portfolio and creating an account.</p>
                    <p>You can now:</p>
                    <ul>
                        <li>Leave messages in the guestbook</li>
                        <li>Comment on blog posts (coming soon)</li>
                        <li>Get notifications about new content</li>
                    </ul>
                    <p>Feel free to explore and reach out if you have any questions!</p>
                    <br>
                    <p>Best regards,<br>Your Portfolio Owner</p>
                ",
                TextBody = $@"
                    Welcome {name}!
                    
                    Thank you for visiting my portfolio and creating an account.
                    
                    You can now:
                    - Leave messages in the guestbook
                    - Comment on blog posts (coming soon)
                    - Get notifications about new content
                    
                    Feel free to explore and reach out if you have any questions!
                    
                    Best regards,
                    Your Portfolio Owner
                "
            };

            emailMessage.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(_configuration["Email:SmtpHost"], 
                int.Parse(_configuration["Email:SmtpPort"]!), SecureSocketOptions.StartTls);
            
            await client.AuthenticateAsync(_configuration["Email:Username"], _configuration["Email:Password"]);
            await client.SendAsync(emailMessage);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Welcome email sent successfully to {Email}", toEmail);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send welcome email to {Email}", toEmail);
        }
    }

    public async Task SendBlogNotificationAsync(string toEmail, string blogTitle, string blogUrl)
    {
        try
        {
            var emailMessage = new MimeMessage();
            emailMessage.From.Add(new MailboxAddress("Portfolio Blog", _configuration["Email:FromEmail"]));
            emailMessage.To.Add(new MailboxAddress("", toEmail));
            emailMessage.Subject = $"New Blog Post: {blogTitle}";

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = $@"
                    <h2>New Blog Post Published!</h2>
                    <p>A new blog post has been published on the portfolio:</p>
                    <h3><a href='{blogUrl}'>{blogTitle}</a></h3>
                    <p><a href='{blogUrl}' style='background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Read Now</a></p>
                    <br>
                    <p>Thank you for your interest!</p>
                ",
                TextBody = $@"
                    New Blog Post Published!
                    
                    A new blog post has been published on the portfolio:
                    
                    {blogTitle}
                    
                    Read it here: {blogUrl}
                    
                    Thank you for your interest!
                "
            };

            emailMessage.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(_configuration["Email:SmtpHost"], 
                int.Parse(_configuration["Email:SmtpPort"]!), SecureSocketOptions.StartTls);
            
            await client.AuthenticateAsync(_configuration["Email:Username"], _configuration["Email:Password"]);
            await client.SendAsync(emailMessage);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Blog notification email sent successfully to {Email}", toEmail);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send blog notification email to {Email}", toEmail);
        }
    }
}