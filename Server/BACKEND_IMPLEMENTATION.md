# Portfolio Backend API Documentation

## Overview

A comprehensive .NET 8 backend API for a modern portfolio website with authentication, blog management, real-time guestbook, project showcase, and contact management.

## Features Implemented

### ✅ Authentication & Authorization
- **OAuth Integration**: GitHub and Google OAuth providers
- **JWT Tokens**: Secure authentication with 24-hour expiry
- **User Management**: Automatic user creation and profile updates

### ✅ Blog Management
- **CRUD Operations**: Create, read, update, delete blog posts
- **Markdown Support**: Rich text content with Markdig rendering
- **SEO Optimization**: Meta tags, descriptions, and Open Graph data
- **Draft/Publish System**: Content workflow management
- **View Tracking**: Post analytics and engagement metrics

### ✅ Real-time Guestbook
- **SignalR Integration**: Live updates for new entries
- **Moderation System**: Approve/reject guestbook entries
- **User Authentication**: Both anonymous and authenticated entries
- **Real-time Notifications**: Instant updates to all connected clients

### ✅ Project Portfolio
- **Project Management**: Showcase development projects
- **Technology Tags**: Categorize projects by tech stack
- **Featured Projects**: Highlight important work
- **Sort Order**: Customizable project display order

### ✅ Contact Management
- **Contact Form**: Secure message submission
- **Email Notifications**: Automatic email alerts for new messages
- **Message Management**: Admin interface for managing inquiries
- **Spam Protection**: IP tracking and user agent logging

### ✅ SEO & Analytics
- **Dynamic Meta Tags**: Page-specific SEO optimization
- **Structured Data**: JSON-LD schema markup
- **Sitemap Generation**: Automated sitemap for search engines
- **Portfolio Statistics**: Comprehensive analytics dashboard

### ✅ Security Features
- **HTTPS Enforcement**: Secure connections only
- **CORS Configuration**: Proper cross-origin resource sharing
- **Security Headers**: X-Frame-Options, CSP, XSS protection
- **Input Validation**: Comprehensive data validation
- **Rate Limiting Ready**: Infrastructure for API rate limiting

## API Endpoints

### Authentication (`/api/auth`)
```
POST   /api/auth/login          - OAuth login (GitHub/Google)
POST   /api/auth/refresh        - Refresh JWT token
GET    /api/auth/me            - Get current user info
POST   /api/auth/logout        - Logout (client-side token removal)
```

### Blog Management (`/api/blog`)
```
GET    /api/blog               - Get blog posts (paginated)
GET    /api/blog/{slug}        - Get specific blog post
POST   /api/blog               - Create new blog post [Auth]
PUT    /api/blog/{id}          - Update blog post [Auth]
DELETE /api/blog/{id}          - Delete blog post [Auth]
POST   /api/blog/{id}/increment-view - Increment view count
POST   /api/blog/render-markdown - Render markdown to HTML
```

### Guestbook (`/api/guestbook`)
```
GET    /api/guestbook          - Get guestbook entries (paginated)
POST   /api/guestbook          - Create new entry
GET    /api/guestbook/{id}     - Get specific entry
PUT    /api/guestbook/{id}/approve - Approve entry [Auth]
DELETE /api/guestbook/{id}     - Delete entry [Auth]
```

### Projects (`/api/projects`)
```
GET    /api/projects           - Get all projects
GET    /api/projects/{id}      - Get specific project
POST   /api/projects           - Create new project [Auth]
PUT    /api/projects/{id}      - Update project [Auth]
DELETE /api/projects/{id}      - Delete project [Auth]
PUT    /api/projects/{id}/reorder - Reorder project [Auth]
```

### Contact (`/api/contact`)
```
POST   /api/contact            - Send contact message
GET    /api/contact/messages   - Get all messages [Auth]
GET    /api/contact/messages/{id} - Get specific message [Auth]
PUT    /api/contact/messages/{id}/mark-replied - Mark as replied [Auth]
DELETE /api/contact/messages/{id} - Delete message [Auth]
```

### Portfolio Data (`/api/portfolio`)
```
GET    /api/portfolio/stats           - Get portfolio statistics
GET    /api/portfolio/seo-data        - Get SEO metadata for pages
GET    /api/portfolio/structured-data - Get JSON-LD structured data
GET    /api/portfolio/sitemap         - Get sitemap data
```

### Real-time WebSocket (`/hubs/guestbook`)
```
SignalR Hub for real-time guestbook updates
Events: NewGuestbookEntry, GuestbookEntryApproved, GuestbookEntryDeleted
```

## Database Schema

### Users Table
- **Id**: Primary key
- **Email**: User email (unique)
- **Name**: Display name
- **Avatar**: Profile picture URL
- **Provider**: OAuth provider (github/google)
- **ProviderId**: Provider-specific user ID
- **CreatedAt**, **UpdatedAt**: Timestamps

### BlogPosts Table
- **Id**: Primary key
- **Title**: Post title
- **Slug**: URL-friendly identifier (unique)
- **Excerpt**: Short description
- **Content**: Full markdown content
- **FeaturedImage**: Header image URL
- **Tags**: JSON array of tags
- **IsPublished**: Publication status
- **ViewCount**: Analytics counter
- **AuthorId**: Foreign key to Users
- **CreatedAt**, **UpdatedAt**, **PublishedAt**: Timestamps
- **SEO Fields**: MetaTitle, MetaDescription, OgImage

### GuestbookEntries Table
- **Id**: Primary key
- **Name**: Visitor name
- **Message**: Entry content
- **Email**: Contact email (optional)
- **Website**: Visitor website (optional)
- **Avatar**: Profile picture
- **IsApproved**: Moderation status
- **UserId**: Foreign key to Users (optional)
- **CreatedAt**: Timestamp

### Projects Table
- **Id**: Primary key
- **Title**: Project name
- **Description**: Short description
- **LongDescription**: Detailed description
- **Image**: Project screenshot
- **Technologies**: JSON array of tech stack
- **GitHubUrl**: Repository link
- **LiveUrl**: Demo/production link
- **SortOrder**: Display ordering
- **IsFeatured**: Featured project flag
- **IsActive**: Visibility status
- **CreatedAt**, **UpdatedAt**: Timestamps

### ContactMessages Table
- **Id**: Primary key
- **Name**: Sender name
- **Email**: Contact email
- **Subject**: Message subject
- **Message**: Message content
- **IsRead**: Read status
- **IsReplied**: Reply status
- **IpAddress**: Sender IP for security
- **UserAgent**: Browser information
- **CreatedAt**: Timestamp

## Configuration

### Required Environment Variables
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "SQL Server connection string"
  },
  "Jwt": {
    "Secret": "256-bit secret key",
    "Issuer": "Your app name",
    "Audience": "Your app users"
  },
  "GitHub": {
    "ClientId": "GitHub OAuth app client ID",
    "ClientSecret": "GitHub OAuth app secret"
  },
  "Google": {
    "ClientId": "Google OAuth client ID",
    "ClientSecret": "Google OAuth client secret"
  },
  "Email": {
    "SmtpHost": "SMTP server host",
    "SmtpPort": "SMTP port (587)",
    "Username": "SMTP username",
    "Password": "SMTP password or app password",
    "FromEmail": "Sender email address",
    "ToEmail": "Recipient email for contact forms"
  }
}
```

## Security Implementation

### Authentication Flow
1. **Frontend**: Initiates OAuth with provider
2. **Provider**: Returns authorization code
3. **Backend**: Exchanges code for access token
4. **Backend**: Retrieves user profile from provider
5. **Backend**: Creates/updates user in database
6. **Backend**: Returns JWT token to frontend

### Authorization
- **Public Endpoints**: Blog reading, guestbook viewing, project listing
- **Protected Endpoints**: Content creation, admin functions, message management
- **JWT Validation**: All protected routes validate token signature and expiry

### Data Protection
- **Input Validation**: Model validation attributes
- **SQL Injection**: Entity Framework parameterized queries
- **XSS Protection**: Content sanitization and CSP headers
- **CSRF Protection**: SameSite cookie configuration

## Deployment Ready Features

### Production Considerations
- **Database Migrations**: EF Core migrations for schema updates
- **Error Handling**: Comprehensive exception handling and logging
- **Performance**: Optimized queries with proper indexing
- **Scalability**: Stateless design with JWT authentication
- **Monitoring**: Structured logging for application insights
- **Health Checks**: Built-in ASP.NET Core health check endpoints

### Docker Support (Optional)
The application can be containerized with:
- Multi-stage Dockerfile for optimized builds
- Docker Compose for development environment
- Environment-based configuration management

## Frontend Integration

### CORS Configuration
```csharp
// Configured for Angular development server
AllowOrigins("http://localhost:4200", "https://localhost:4200")
AllowAnyMethod()
AllowAnyHeader()
AllowCredentials()
```

### SignalR Client Connection
```typescript
// Frontend connection example
const connection = new signalR.HubConnectionBuilder()
  .withUrl("/hubs/guestbook")
  .build();
```

### Authentication Header
```typescript
// Include JWT token in API requests
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

## Testing & Development

### Development Database
- Uses LocalDB for development
- Automatic database creation on first run
- Seed data for initial projects

### API Testing
- Swagger UI available at `/swagger` in development
- Comprehensive endpoint documentation
- Request/response examples

### Real-time Testing
- SignalR connection testing via browser console
- Live guestbook updates during development

---

## 🎯 Production Deployment Checklist

- [ ] Configure production database connection string
- [ ] Set up OAuth applications (GitHub/Google) with production URLs
- [ ] Configure SMTP server for email notifications
- [ ] Update CORS origins for production domain
- [ ] Set secure JWT secret (256+ bits)
- [ ] Enable HTTPS and update security headers
- [ ] Configure application insights/logging
- [ ] Set up database backups
- [ ] Configure domain and SSL certificate
- [ ] Test all authentication flows
- [ ] Verify email functionality
- [ ] Test real-time features

The backend is now fully implemented and ready to support your Angular frontend with enterprise-level features including authentication, real-time updates, comprehensive content management, and production-ready security! 🚀