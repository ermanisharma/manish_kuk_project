# 📋 Deployment Checklist for www.codenzahub.com

Use this checklist to ensure a smooth deployment after fixing the SPA routing issue.

---

## Pre-Deployment Checklist

### ✅ Configuration Files
- [ ] `vercel.json` exists in Client root
- [ ] `web.config` exists in Client root
- [ ] `.htaccess` exists in Client root
- [ ] `angular.json` includes config files in assets

### ✅ Code Review
- [ ] All routes defined in `app.routes.ts`
- [ ] Base href set to `/` in `index.html`
- [ ] Router configuration enhanced with scroll restoration
- [ ] No hardcoded API URLs (use environment variables)

### ✅ Environment Configuration
- [ ] Production environment file configured
- [ ] API endpoints verified
- [ ] External service URLs checked
- [ ] Authentication settings confirmed

---

## Build Process

### ✅ Clean Build
```bash
# Option 1: Use the verification script
.\build-and-verify.ps1

# Option 2: Manual build
npm run build
```

- [ ] Build completed without errors
- [ ] No TypeScript compilation errors
- [ ] No linting errors
- [ ] Bundle size within acceptable limits

### ✅ Verify Build Output
Check `dist/Client/browser` contains:
- [ ] `index.html`
- [ ] JavaScript bundles (*.js)
- [ ] CSS files (*.css)
- [ ] Assets folder
- [ ] `vercel.json` (if deploying to Vercel)
- [ ] `web.config` (if deploying to Azure/IIS)
- [ ] `.htaccess` (if deploying to Apache)

---

## Platform-Specific Deployment

### For Vercel
- [ ] Vercel CLI installed (`npm install -g vercel`)
- [ ] Logged into Vercel (`vercel login`)
- [ ] Environment variables set in Vercel dashboard
- [ ] Deploy command: `vercel --prod`
- [ ] Custom domain configured (www.codenzahub.com)
- [ ] DNS records updated

### For Azure App Service
- [ ] Azure subscription active
- [ ] App Service created
- [ ] Node.js runtime configured
- [ ] Deployment credentials set
- [ ] Upload contents of `dist/Client/browser`
- [ ] Verify `web.config` is present
- [ ] Custom domain configured
- [ ] SSL certificate installed

### For Apache Server
- [ ] Apache installed and running
- [ ] `mod_rewrite` module enabled
- [ ] `mod_headers` module enabled
- [ ] Upload contents of `dist/Client/browser`
- [ ] Verify `.htaccess` is present
- [ ] File permissions set correctly
- [ ] SSL certificate installed

---

## Post-Deployment Testing

### ✅ Route Testing
Test all routes by accessing them directly:
- [ ] `https://www.codenzahub.com/` - Home page
- [ ] `https://www.codenzahub.com/projects` - Projects page
- [ ] `https://www.codenzahub.com/about` - About page
- [ ] `https://www.codenzahub.com/contact` - Contact page
- [ ] `https://www.codenzahub.com/resume` - Resume page
- [ ] `https://www.codenzahub.com/blog` - Blog page
- [ ] `https://www.codenzahub.com/guestbook` - Guestbook page

### ✅ Refresh Testing
For each route above:
- [ ] Open in new tab
- [ ] Press F5 to refresh
- [ ] Should load without 404 error

### ✅ Navigation Testing
- [ ] Click all navigation menu items
- [ ] Use browser back button
- [ ] Use browser forward button
- [ ] All transitions smooth
- [ ] No console errors

### ✅ Performance Testing
- [ ] Run Lighthouse audit (target: 90+ score)
- [ ] Check Core Web Vitals
- [ ] Verify assets are cached (check Network tab)
- [ ] Confirm compression is working (check Response Headers)
- [ ] Page load time acceptable (< 3 seconds)

### ✅ Security Testing
- [ ] HTTPS working correctly
- [ ] Security headers present (check Response Headers):
  - [ ] X-Content-Type-Options: nosniff
  - [ ] X-Frame-Options: DENY
  - [ ] X-XSS-Protection: 1; mode=block
  - [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] SSL certificate valid
- [ ] No mixed content warnings

### ✅ SEO Testing
- [ ] Meta tags present on all pages
- [ ] Page titles correct
- [ ] Open Graph tags working (test with Facebook debugger)
- [ ] Twitter Card tags working (test with Twitter Card validator)
- [ ] Sitemap accessible
- [ ] Robots.txt configured

### ✅ Cross-Browser Testing
Test on:
- [ ] Chrome/Chromium (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### ✅ Mobile Testing
Test on:
- [ ] iOS Safari
- [ ] Android Chrome
- [ ] Responsive design working
- [ ] Touch interactions working

---

## Monitoring & Analytics

### ✅ Set Up Monitoring
- [ ] Google Analytics configured
- [ ] Error tracking set up (e.g., Sentry)
- [ ] Uptime monitoring configured
- [ ] Performance monitoring active

### ✅ Log Verification
- [ ] Server logs accessible
- [ ] No 404 errors in logs for app routes
- [ ] No server errors (500s)
- [ ] API calls working correctly

---

## Rollback Plan (If Needed)

If issues occur after deployment:

1. **Quick Fix Options**
   - [ ] Redeploy previous version
   - [ ] Check and fix config file
   - [ ] Verify DNS settings

2. **Rollback Steps**
   ```bash
   # For Vercel
   vercel rollback
   
   # For Git-based deployments
   git revert <commit-hash>
   git push
   ```

3. **Emergency Contacts**
   - [ ] Hosting support number ready
   - [ ] Domain registrar contact info
   - [ ] Backup of previous working build

---

## Final Verification

### ✅ User Experience Check
- [ ] All pages load correctly
- [ ] Forms work properly
- [ ] Images load correctly
- [ ] Animations smooth
- [ ] No broken links

### ✅ Stakeholder Sign-off
- [ ] Test with stakeholders
- [ ] Gather feedback
- [ ] Document any issues
- [ ] Create post-deployment report

---

## Post-Deployment Tasks

### ✅ Documentation
- [ ] Update deployment documentation
- [ ] Document any issues encountered
- [ ] Update README if needed
- [ ] Archive deployment logs

### ✅ Communication
- [ ] Notify team of successful deployment
- [ ] Update project status
- [ ] Share live URL with stakeholders

### ✅ Backup
- [ ] Create backup of deployed version
- [ ] Document configuration settings
- [ ] Save environment variables

---

## Success Criteria

Your deployment is successful when:
- ✅ All routes accessible without 404 errors
- ✅ Page refresh works on all routes
- ✅ Navigation is smooth and error-free
- ✅ Performance metrics meet targets
- ✅ Security headers properly configured
- ✅ SEO tags working correctly
- ✅ Analytics tracking active
- ✅ No console errors
- ✅ Mobile responsive
- ✅ Cross-browser compatible

---

## 🎉 Deployment Complete!

Once all items are checked:
- ✅ Mark deployment as successful
- ✅ Celebrate! 🎊
- ✅ Monitor for first 24 hours
- ✅ Address any user feedback promptly

---

**Last Updated**: After SPA routing fix implementation
**Next Review**: After successful deployment

Good luck with your deployment! 🚀
