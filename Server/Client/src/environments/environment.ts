export const environment = {
  production: false,
  apiUrl: 'https://localhost:7001/api',
  socketUrl: 'https://localhost:7001',
  calendarConfig: {
    defaultCalLink: 'your-username/30min',
    theme: 'light' as const
  },
  oauth: {
    github: {
      clientId: 'your-github-client-id'
    },
    google: {
      clientId: 'your-google-client-id'
    }
  },
  email: {
    resendApiKey: 'your-resend-api-key',
    fromEmail: 'noreply@yourdomain.com'
  },
  seo: {
    siteName: 'Developer Portfolio',
    siteUrl: 'http://localhost:4200',
    defaultImage: '/assets/profile-lg.jpg',
    twitterHandle: '@yourusername'
  }
};