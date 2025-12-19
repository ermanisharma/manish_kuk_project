# 🚀 Vercel Deployment Strategy

## Overview

This deployment strategy covers deploying both your Angular frontend and .NET Core backend using Vercel with optimal performance, SEO, and CI/CD pipeline.

## 🏗️ Architecture Overview

```
Frontend (Angular SSR) → Vercel
Backend (.NET Core API) → Vercel Serverless Functions or Azure
Database (PostgreSQL) → Vercel Postgres or Azure SQL
```

## 📁 Project Structure for Deployment

```
portfolio.2.0/
├── Server/
│   ├── Client/ (Angular App)
│   │   ├── vercel.json
│   │   ├── package.json
│   │   └── src/
│   └── Backend/ (.NET Core API)
│       ├── vercel.json
│       ├── Portfolio.API.csproj
│       └── Controllers/
├── .github/
│   └── workflows/
│       ├── deploy-frontend.yml
│       └── deploy-backend.yml
└── README.md
```

## 🔧 Angular Frontend Deployment

### 1. Create `vercel.json` in Client folder

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "buildCommand": "npm run build",
        "outputDirectory": "dist/Client"
      }
    }
  ],
  "routes": [
    {
      "src": "/assets/(.*)",
      "headers": {
        "cache-control": "public, max-age=31536000, immutable"
      }
    },
    {
      "src": "/(.*\\.(js|css|ico|png|jpg|jpeg|svg|webp|gif))",
      "headers": {
        "cache-control": "public, max-age=31536000, immutable"
      }
    },
    {
      "handle": "filesystem"
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=63072000; includeSubDomains; preload"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-backend-api.vercel.app/api/$1"
    }
  ]
}
```

### 2. Update Angular Build Configuration

Update `angular.json`:

```json
{
  "projects": {
    "Client": {
      "architect": {
        "build": {
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kb",
                  "maximumError": "1mb"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kb",
                  "maximumError": "8kb"
                }
              ],
              "outputHashing": "all",
              "extractLicenses": true,
              "optimization": true,
              "sourceMap": false,
              "namedChunks": false
            }
          }
        }
      }
    }
  }
}
```

### 3. Update Package.json Scripts

```json
{
  "scripts": {
    "build": "ng build --configuration production",
    "build:ssr": "ng build && ng run Client:server",
    "serve:ssr": "node dist/Client/server/server.mjs",
    "prerender": "ng run Client:prerender"
  }
}
```

## 🔧 .NET Core Backend Deployment

### Option A: Vercel Serverless Functions

Create `api/` folder in your Client directory:

```
Client/
├── api/
│   ├── auth/
│   │   ├── login.cs
│   │   ├── register.cs
│   │   └── me.cs
│   ├── posts/
│   │   ├── index.cs
│   │   └── [slug].cs
│   └── guestbook/
│       └── index.cs
```

Example Vercel Function (`api/posts/index.cs`):
```csharp
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.WebJobs;
using Microsoft.Azure.WebJobs.Extensions.Http;
using Microsoft.Extensions.Logging;
using System.Threading.Tasks;

namespace Portfolio.Api
{
    public static class PostsApi
    {
        [FunctionName("GetPosts")]
        public static async Task<IActionResult> Run(
            [HttpTrigger(AuthorizationLevel.Anonymous, "get", Route = "posts")] HttpRequest req,
            ILogger log)
        {
            // Your API logic here
            return new OkObjectResult(new { success = true, data = new[] { /* posts */ } });
        }
    }
}
```

### Option B: Azure App Service (Recommended for .NET)

Deploy your full .NET Core API to Azure App Service and update Vercel config:

```json
{
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://your-portfolio-api.azurewebsites.net/api/$1"
    }
  ]
}
```

## 🗄️ Database Configuration

### Vercel Postgres (Recommended)

1. Add Vercel Postgres to your project
2. Update environment variables:

```bash
# Vercel Environment Variables
POSTGRES_URL="postgres://..."
POSTGRES_PRISMA_URL="postgres://..."
POSTGRES_URL_NON_POOLING="postgres://..."

# JWT Configuration
JWT_SECRET="your-jwt-secret"
JWT_ISSUER="your-portfolio"
JWT_AUDIENCE="your-portfolio-users"

# OAuth Configuration
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Email Configuration
RESEND_API_KEY="your-resend-api-key"
FROM_EMAIL="noreply@yourdomain.com"

# Site Configuration
SITE_URL="https://yourportfolio.vercel.app"
TWITTER_HANDLE="@yourusername"
```

### Database Migration Script

Create `scripts/migrate.js`:

```javascript
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  // Create initial admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@yourportfolio.com' },
    update: {},
    create: {
      email: 'admin@yourportfolio.com',
      name: 'Portfolio Admin',
      provider: 'Local',
      role: 'Admin',
      password: 'hashed_password_here'
    }
  });

  console.log('Database seeded:', adminUser);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## 🔄 CI/CD Pipeline

### GitHub Actions for Frontend

`.github/workflows/deploy-frontend.yml`:

```yaml
name: Deploy Frontend to Vercel

on:
  push:
    branches: [main]
    paths: ['Server/Client/**']
  pull_request:
    branches: [main]
    paths: ['Server/Client/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: 'Server/Client/package-lock.json'
      
      - name: Install dependencies
        working-directory: ./Server/Client
        run: npm ci
      
      - name: Run tests
        working-directory: ./Server/Client
        run: npm run test:ci
      
      - name: Build application
        working-directory: ./Server/Client
        run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@v1
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./Server/Client
```

### GitHub Actions for Backend

`.github/workflows/deploy-backend.yml`:

```yaml
name: Deploy Backend to Azure

on:
  push:
    branches: [main]
    paths: ['Server/Backend/**', 'Server/Client/prisma/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup .NET
        uses: actions/setup-dotnet@v3
        with:
          dotnet-version: '8.0'
      
      - name: Restore dependencies
        working-directory: ./Server/Backend
        run: dotnet restore
      
      - name: Build
        working-directory: ./Server/Backend
        run: dotnet build --configuration Release --no-restore
      
      - name: Test
        working-directory: ./Server/Backend
        run: dotnet test --no-build --verbosity normal
      
      - name: Publish
        working-directory: ./Server/Backend
        run: dotnet publish --configuration Release --output ./publish
      
      - name: Deploy to Azure
        uses: azure/webapps-deploy@v2
        with:
          app-name: 'your-portfolio-api'
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: './Server/Backend/publish'
```

## ⚡ Performance Optimizations

### 1. Angular Optimizations

Update `src/main.ts`:

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServiceWorker } from '@angular/service-worker';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { environment } from './environments/environment';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...appConfig.providers,
    provideServiceWorker('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
}).catch(err => console.error(err));
```

### 2. Create Service Worker Configuration

`ngsw-config.json`:

```json
{
  "$schema": "./node_modules/@angular/service-worker/config/schema.json",
  "index": "/index.html",
  "assetGroups": [
    {
      "name": "app",
      "installMode": "prefetch",
      "resources": {
        "files": [
          "/favicon.ico",
          "/index.html",
          "/main.*.js",
          "/polyfills.*.js",
          "/runtime.*.js",
          "/styles.*.css"
        ]
      }
    },
    {
      "name": "assets",
      "installMode": "lazy",
      "updateMode": "prefetch",
      "resources": {
        "files": [
          "/assets/**",
          "/*.(eot|svg|cur|jpg|png|webp|gif|otf|ttf|woff|woff2|ani)"
        ]
      }
    }
  ],
  "dataGroups": [
    {
      "name": "api-cache",
      "urls": ["/api/**"],
      "cacheConfig": {
        "maxSize": 100,
        "maxAge": "1h",
        "timeout": "10s",
        "strategy": "freshness"
      }
    }
  ]
}
```

### 3. Image Optimization

Create `next.config.js` for image optimization:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['your-domain.com'],
    formats: ['image/webp', 'image/avif']
  }
};

module.exports = nextConfig;
```

## 📊 Monitoring & Analytics

### 1. Add Vercel Analytics

```typescript
// src/main.ts
import { inject } from '@vercel/analytics';

if (environment.production) {
  inject();
}
```

### 2. Error Monitoring with Sentry

```typescript
import * as Sentry from '@sentry/angular';

Sentry.init({
  dsn: environment.sentryDsn,
  environment: environment.production ? 'production' : 'development'
});
```

## 🚀 Deployment Commands

### Initial Deployment

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login to Vercel
vercel login

# 3. Navigate to Client folder
cd Server/Client

# 4. Deploy
vercel --prod

# 5. Set up environment variables
vercel env add POSTGRES_URL
vercel env add JWT_SECRET
# ... add all other environment variables
```

### Environment-specific Deployments

```bash
# Development
vercel

# Production
vercel --prod

# Preview (for PRs)
vercel --target preview
```

## 🔒 Security Checklist

- [ ] Environment variables are set in Vercel dashboard
- [ ] CORS is configured correctly in .NET backend
- [ ] JWT secrets are secure and rotated
- [ ] OAuth redirect URLs are whitelisted
- [ ] Database connection is secured
- [ ] Rate limiting is implemented
- [ ] Input validation is in place
- [ ] Security headers are configured
- [ ] HTTPS is enforced

## 📈 Post-Deployment Tasks

1. **Set up monitoring**: Configure uptime monitoring
2. **SEO optimization**: Submit sitemap to search engines
3. **Performance testing**: Run Lighthouse audits
4. **Security scanning**: Use tools like Snyk for vulnerability scanning
5. **Analytics setup**: Configure Google Analytics or similar
6. **Backup strategy**: Set up database backups
7. **Domain configuration**: Set up custom domain and SSL

## 🎯 Success Metrics

- **Lighthouse Score**: 90+ for all metrics
- **Core Web Vitals**: All green
- **Build Time**: < 3 minutes
- **Deploy Time**: < 2 minutes
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s

This deployment strategy ensures a robust, scalable, and high-performance portfolio with excellent SEO and user experience!