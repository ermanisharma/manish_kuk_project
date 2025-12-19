# Portfolio Backend - Quick Start Guide

## 🚀 Server Implementation Complete!

Your .NET Core backend has been successfully implemented with all the features to match your Angular frontend.

## ✅ What's Been Implemented

### 1. **Authentication System**
- OAuth integration for GitHub and Google
- JWT token management with 24-hour expiry
- Secure user registration and login

### 2. **Blog Management API**
- Full CRUD operations for blog posts
- Markdown rendering with Markdig
- SEO optimization with meta tags
- Draft/publish workflow
- View count tracking

### 3. **Real-time Guestbook**
- SignalR hub for live updates
- Moderation system for entries
- Support for both anonymous and authenticated users

### 4. **Project Portfolio API**
- Project management with featured/active flags
- Technology stack tagging
- Custom sort ordering
- GitHub and live demo links

### 5. **Contact Management**
- Secure contact form handling
- Email notifications with MailKit
- Admin interface for message management
- Spam protection with IP tracking

### 6. **SEO & Analytics**
- Dynamic meta tag generation
- JSON-LD structured data
- Automated sitemap generation
- Portfolio statistics dashboard

### 7. **Security Features**
- HTTPS enforcement
- CORS configuration for Angular
- Security headers (CSP, X-Frame-Options, etc.)
- Input validation and sanitization

## 🔧 Configuration Required

### 1. Update `appsettings.json`
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Your SQL Server connection string"
  },
  "Jwt": {
    "Secret": "Your256BitSecretKey...",
    "Issuer": "YourPortfolioApp",
    "Audience": "YourPortfolioUsers"
  },
  "GitHub": {
    "ClientId": "your_github_oauth_client_id",
    "ClientSecret": "your_github_oauth_secret"
  },
  "Google": {
    "ClientId": "your_google_oauth_client_id.apps.googleusercontent.com",
    "ClientSecret": "your_google_oauth_secret"
  },
  "Email": {
    "SmtpHost": "smtp.gmail.com",
    "SmtpPort": "587",
    "Username": "your_email@gmail.com",
    "Password": "your_app_password",
    "FromEmail": "your_email@gmail.com",
    "ToEmail": "your_email@gmail.com"
  }
}
```

### 2. Database Setup
The project is configured to use SQL Server LocalDB by default:
```bash
# The database will be created automatically on first run
# Or manually create/migrate:
dotnet ef database update
```

### 3. OAuth Applications Setup

#### GitHub OAuth:
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:4200/auth/callback`
4. Copy Client ID and Secret to configuration

#### Google OAuth:
1. Go to Google Cloud Console
2. Create/select a project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized origins: `http://localhost:4200`
6. Copy Client ID and Secret to configuration

## 🏃‍♂️ Running the Server

### Development Mode:
```bash
cd "C:\Data\github\portfolio.2.0\Server"
dotnet run
```

### Production Build:
```bash
dotnet build --configuration Release
dotnet run --configuration Release
```

The server will start at:
- **HTTP**: `http://localhost:5000`
- **HTTPS**: `https://localhost:5001`
- **Swagger UI**: `https://localhost:5001/swagger`

## 🔌 API Endpoints Summary

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/login` | POST | OAuth login | No |
| `/api/auth/me` | GET | Current user | Yes |
| `/api/blog` | GET | List blog posts | No |
| `/api/blog/{slug}` | GET | Get blog post | No |
| `/api/blog` | POST | Create post | Yes |
| `/api/guestbook` | GET | List entries | No |
| `/api/guestbook` | POST | Add entry | No |
| `/api/projects` | GET | List projects | No |
| `/api/contact` | POST | Send message | No |
| `/api/portfolio/stats` | GET | Portfolio stats | No |
| `/hubs/guestbook` | WebSocket | Real-time updates | No |

## 🔗 Frontend Integration

### 1. Update Angular Environment
```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'https://localhost:5001/api',
  hubUrl: 'https://localhost:5001/hubs'
};
```

### 2. CORS Configuration
The server is already configured to accept requests from:
- `http://localhost:4200` (Angular dev server)
- `https://localhost:4200` (Angular HTTPS)

### 3. SignalR Connection
```typescript
// Guestbook real-time connection
const connection = new signalR.HubConnectionBuilder()
  .withUrl('https://localhost:5001/hubs/guestbook')
  .build();
```

## 🧪 Testing the API

### 1. Using Swagger UI
Navigate to `https://localhost:5001/swagger` to test all endpoints interactively.

### 2. Test Authentication Flow
1. Start the server
2. Call `/api/auth/login` with OAuth code
3. Use returned JWT token in Authorization header for protected endpoints

### 3. Test Real-time Features
Open multiple browser tabs to `/hubs/guestbook` and test live guestbook updates.

## 📂 Project Structure

```
Server/
├── Controllers/          # API endpoints
│   ├── AuthController.cs
│   ├── BlogController.cs
│   ├── GuestbookController.cs
│   ├── ProjectsController.cs
│   ├── ContactController.cs
│   └── PortfolioController.cs
├── Data/
│   └── PortfolioDbContext.cs
├── DTOs/                 # Data transfer objects
├── Hubs/                 # SignalR hubs
├── Models/               # Entity models
├── Services/             # Business logic
└── Program.cs            # Application configuration
```

## 🎯 Next Steps

1. **Configure OAuth applications** with your GitHub/Google accounts
2. **Set up email SMTP** for contact form notifications
3. **Update connection string** for your preferred database
4. **Test all endpoints** using Swagger UI
5. **Integrate with your Angular frontend**
6. **Deploy to production** with proper environment configuration

## 🔒 Security Notes

- **JWT Secret**: Use a strong 256+ bit secret in production
- **HTTPS**: Always use HTTPS in production
- **Database**: Use proper SQL Server instance for production
- **OAuth**: Register production domains in OAuth applications
- **Email**: Use app-specific passwords for Gmail SMTP

Your backend is now fully implemented and ready to power your Angular portfolio with enterprise-level features! 🎉