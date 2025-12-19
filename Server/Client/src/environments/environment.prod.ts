export const environment = {
  production: true,
  apiUrl: '/api',
  socketUrl: '',
  calendarConfig: {
    defaultCalLink: 'your-username/30min',
    theme: 'light' as const
  },
  oauth: {
    github: {
      clientId: process.env['GITHUB_CLIENT_ID'] || ''
    },
    google: {
      clientId: process.env['GOOGLE_CLIENT_ID'] || ''
    }
  },
  email: {
    resendApiKey: process.env['RESEND_API_KEY'] || '',
    fromEmail: process.env['FROM_EMAIL'] || 'noreply@yourdomain.com'
  },
  seo: {
    siteName: 'Developer Portfolio',
    siteUrl: process.env['SITE_URL'] || 'https://yourportfolio.com',
    defaultImage: '/assets/profile-lg.jpg',
    twitterHandle: process.env['TWITTER_HANDLE'] || '@yourusername'
  }
};