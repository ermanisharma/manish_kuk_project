# .NET Core API Endpoints Specification

This document specifies all the API endpoints that your .NET Core backend should implement to work with the Angular frontend.

## Base Configuration

- **Base URL**: `https://localhost:7001/api`
- **Authentication**: JWT Bearer tokens
- **Content-Type**: `application/json`
- **CORS**: Enable for `http://localhost:4200` (development) and your production domain

## Authentication Endpoints

### POST /api/auth/register
```json
Request:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response:
{
  "success": true,
  "data": {
    "user": {
      "id": "string",
      "email": "string",
      "name": "string",
      "avatar": "string|null",
      "provider": "Local|GitHub|Google",
      "role": "User|Admin",
      "createdAt": "datetime",
      "updatedAt": "datetime"
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token",
    "expiresIn": 3600
  }
}
```

### POST /api/auth/login
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response: Same as register
```

### POST /api/auth/refresh
```json
Request:
{
  "refreshToken": "refresh_token"
}

Response: Same as register (new tokens)
```

### GET /api/auth/me
**Headers**: `Authorization: Bearer {token}`
```json
Response:
{
  "success": true,
  "data": {
    "id": "string",
    "email": "string",
    "name": "string",
    "avatar": "string|null",
    "provider": "Local|GitHub|Google",
    "role": "User|Admin",
    "createdAt": "datetime",
    "updatedAt": "datetime"
  }
}
```

### GET /api/auth/github
OAuth redirect to GitHub

### GET /api/auth/github/callback
OAuth callback from GitHub

### GET /api/auth/google
OAuth redirect to Google

### GET /api/auth/google/callback
OAuth callback from Google

### POST /api/auth/logout
**Headers**: `Authorization: Bearer {token}`

## Blog Endpoints

### GET /api/posts
```json
Query Parameters:
- published: boolean (optional)
- page: number (optional, default: 1)
- pageSize: number (optional, default: 10)
- tag: string (optional)

Response:
{
  "success": true,
  "data": {
    "items": [BlogPost...],
    "totalCount": number,
    "pageNumber": number,
    "pageSize": number,
    "totalPages": number,
    "hasNextPage": boolean,
    "hasPreviousPage": boolean
  }
}
```

### GET /api/posts/{slug}
```json
Response:
{
  "success": true,
  "data": {BlogPost}
}
```

### GET /api/posts/featured
Returns featured blog posts

### GET /api/posts/tag/{tagSlug}
Returns posts by tag

### GET /api/posts/search
```json
Query Parameters:
- q: string (search query)
- page: number (optional)
- pageSize: number (optional)
```

### POST /api/posts
**Headers**: `Authorization: Bearer {token}` (Admin only)
```json
Request:
{
  "title": "string",
  "content": "string",
  "excerpt": "string|null",
  "published": boolean,
  "featured": boolean,
  "image": "string|null",
  "metaTitle": "string|null",
  "metaDescription": "string|null",
  "tagIds": ["string"]
}
```

### PUT /api/posts/{id}
**Headers**: `Authorization: Bearer {token}` (Admin only)

### DELETE /api/posts/{id}
**Headers**: `Authorization: Bearer {token}` (Admin only)

### GET /api/posts/validate-slug/{slug}
```json
Response:
{
  "success": true,
  "data": {
    "available": boolean
  }
}
```

## Tags Endpoints

### GET /api/tags
Returns all blog tags

### POST /api/tags
**Headers**: `Authorization: Bearer {token}` (Admin only)
```json
Request:
{
  "name": "string",
  "slug": "string",
  "color": "string"
}
```

## Guestbook Endpoints

### GET /api/guestbook
Returns approved guestbook entries

### GET /api/guestbook/all
**Headers**: `Authorization: Bearer {token}` (Admin only)
Returns all guestbook entries

### GET /api/guestbook/pending
**Headers**: `Authorization: Bearer {token}` (Admin only)
Returns pending guestbook entries

### POST /api/guestbook
```json
Request:
{
  "name": "string",
  "message": "string",
  "email": "string|null",
  "website": "string|null"
}
```

### PUT /api/guestbook/{id}/approve
**Headers**: `Authorization: Bearer {token}` (Admin only)

### PUT /api/guestbook/{id}
**Headers**: `Authorization: Bearer {token}` (Admin only)

### DELETE /api/guestbook/{id}
**Headers**: `Authorization: Bearer {token}` (Admin only)

### GET /api/guestbook/stats
**Headers**: `Authorization: Bearer {token}` (Admin only)
```json
Response:
{
  "success": true,
  "data": {
    "total": number,
    "approved": number,
    "pending": number,
    "todayCount": number
  }
}
```

## Contact Endpoints

### POST /api/contact
```json
Request:
{
  "name": "string",
  "email": "string",
  "subject": "string|null",
  "message": "string"
}
```

### GET /api/contact/submissions
**Headers**: `Authorization: Bearer {token}` (Admin only)
Returns all contact submissions

### PUT /api/contact/{id}/replied
**Headers**: `Authorization: Bearer {token}` (Admin only)

## Email Endpoints

### POST /api/email/newsletter/subscribe
```json
Request:
{
  "email": "string",
  "name": "string|null"
}
```

### POST /api/email/newsletter/unsubscribe
```json
Request:
{
  "email": "string"
}
```

### GET /api/email/newsletter/subscribers
**Headers**: `Authorization: Bearer {token}` (Admin only)

### POST /api/email/send
**Headers**: `Authorization: Bearer {token}` (Admin only)
```json
Request:
{
  "to": "string",
  "subject": "string",
  "template": "string",
  "data": {}
}
```

## File Upload Endpoints

### POST /api/upload
**Headers**: `Authorization: Bearer {token}`
**Content-Type**: `multipart/form-data`
```json
Response:
{
  "success": true,
  "data": {
    "fileName": "string",
    "originalName": "string",
    "mimeType": "string",
    "size": number,
    "url": "string"
  }
}
```

## Analytics Endpoints (Optional)

### GET /api/analytics/dashboard
**Headers**: `Authorization: Bearer {token}` (Admin only)

### POST /api/analytics/pageview
Track page views (can be called from frontend)

## Settings Endpoints

### GET /api/settings
Public site settings

### PUT /api/settings
**Headers**: `Authorization: Bearer {token}` (Admin only)

## WebSocket Events (SignalR)

Your .NET Core backend should implement SignalR for real-time features:

### Guestbook Hub (`/guestbookHub`)
- `JoinGuestbook()` - Join guestbook updates
- `EntryAdded(GuestbookEntry entry)` - Broadcast new entry
- `EntryApproved(string entryId)` - Broadcast approval
- `EntryDeleted(string entryId)` - Broadcast deletion

## Required NuGet Packages

```xml
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.Google" />
<PackageReference Include="Microsoft.AspNetCore.Authentication.OAuth" />
<PackageReference Include="Microsoft.AspNetCore.SignalR" />
<PackageReference Include="Microsoft.EntityFrameworkCore.SqlServer" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Design" />
<PackageReference Include="AutoMapper.Extensions.Microsoft.DependencyInjection" />
<PackageReference Include="FluentValidation.AspNetCore" />
<PackageReference Include="Swashbuckle.AspNetCore" />
<PackageReference Include="MailKit" />
<PackageReference Include="BCrypt.Net-Next" />
<PackageReference Include="System.IdentityModel.Tokens.Jwt" />
```

## Environment Variables

```
ConnectionStrings__DefaultConnection=your_connection_string
JWT__SecretKey=your_jwt_secret
JWT__Issuer=your_issuer
JWT__Audience=your_audience
JWT__ExpirationInMinutes=60

GitHub__ClientId=your_github_client_id
GitHub__ClientSecret=your_github_client_secret

Google__ClientId=your_google_client_id
Google__ClientSecret=your_google_client_secret

Email__SmtpHost=smtp.gmail.com
Email__SmtpPort=587
Email__SmtpUser=your_email
Email__SmtpPass=your_password
Email__FromEmail=noreply@yourdomain.com

Resend__ApiKey=your_resend_api_key

UploadSettings__MaxFileSize=5242880
UploadSettings__AllowedExtensions=.jpg,.jpeg,.png,.gif,.pdf,.doc,.docx
UploadSettings__UploadPath=wwwroot/uploads
```

## CORS Configuration

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "https://yourproductiondomain.com")
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});
```

This specification provides everything your .NET Core backend needs to implement to work seamlessly with the Angular frontend!