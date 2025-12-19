import { Injectable, inject } from '@angular/core';
import { SearchIndexService, SearchableContent } from './search-index.service';
import { DOCUMENT } from '@angular/common';

/**
 * Service for indexing content from the website
 * This scans pages and builds searchable content items
 */
@Injectable({
  providedIn: 'root'
})
export class ContentIndexerService {
  private searchIndexService = inject(SearchIndexService);
  private document = inject(DOCUMENT);
  private isIndexing = false;

  /**
   * Index all website content
   */
  public async indexAllContent(): Promise<void> {
    if (this.isIndexing) {
      console.warn('Indexing already in progress');
      return;
    }

    this.isIndexing = true;
    console.log('Starting content indexing...');

    try {
      const allContent: SearchableContent[] = [];

      // Index navigation pages
      allContent.push(...this.getNavigationPages());

      // Index home page content
      allContent.push(...this.indexHomePage());

      // Index about page content
      allContent.push(...this.indexAboutPage());

      // Index projects page content
      allContent.push(...this.indexProjectsPage());

      // Index resume page content
      allContent.push(...this.indexResumePage());

      // Index contact page content
      allContent.push(...this.indexContactPage());

      // Index blog content (can be expanded with actual blog posts)
      allContent.push(...this.indexBlogContent());

      // Add all content to the search index
      this.searchIndexService.initializeIndex(allContent);

      const stats = this.searchIndexService.getIndexStats();
      console.log('Content indexing completed:', stats);
    } catch (error) {
      console.error('Error during content indexing:', error);
    } finally {
      this.isIndexing = false;
    }
  }

  /**
   * Re-index specific page content
   */
  public reindexPage(pageName: string): void {
    console.log(`Re-indexing page: ${pageName}`);
    
    // Remove old content for this page
    const allContent = this.searchIndexService.getAllContent();
    allContent
      .filter(item => item.pageName === pageName)
      .forEach(item => this.searchIndexService.removeContent(item.id));

    // Index new content based on page
    let newContent: SearchableContent[] = [];
    
    switch (pageName.toLowerCase()) {
      case 'home':
        newContent = this.indexHomePage();
        break;
      case 'about':
        newContent = this.indexAboutPage();
        break;
      case 'projects':
        newContent = this.indexProjectsPage();
        break;
      case 'resume':
        newContent = this.indexResumePage();
        break;
      case 'contact':
        newContent = this.indexContactPage();
        break;
      case 'blog':
        newContent = this.indexBlogContent();
        break;
    }

    this.searchIndexService.addMultipleContent(newContent);
  }

  /**
   * Get navigation pages (always searchable)
   */
  private getNavigationPages(): SearchableContent[] {
    return [
      {
        id: 'nav-home',
        title: 'Home',
        description: 'Welcome to my portfolio - A forever work-in-progress showcasing my journey',
        content: 'home landing page portfolio main welcome introduction about me developer engineer',
        route: '/',
        type: 'page',
        icon: 'home',
        pageName: 'Home',
        tags: ['navigation', 'home', 'main'],
        timestamp: Date.now(),
        wordCount: 12
      },
      {
        id: 'nav-projects',
        title: 'Projects',
        description: 'Showcase of my work including web applications, tools, and experiments',
        content: 'projects work portfolio showcase applications apps development code personal professional',
        route: '/projects',
        type: 'page',
        icon: 'work_outline',
        pageName: 'Projects',
        tags: ['navigation', 'projects', 'work'],
        timestamp: Date.now(),
        wordCount: 11
      },
      {
        id: 'nav-blog',
        title: 'Blog',
        description: 'Articles, thoughts, tutorials, and mental models on software development',
        content: 'blog articles thoughts tutorials writing posts content mental models learn teaching',
        route: '/blog',
        type: 'page',
        icon: 'article',
        pageName: 'Blog',
        tags: ['navigation', 'blog', 'articles'],
        timestamp: Date.now(),
        wordCount: 12
      },
      {
        id: 'nav-about',
        title: 'About',
        description: 'Learn more about me, my background, skills, and professional journey',
        content: 'about me bio profile background story who developer engineer career experience',
        route: '/about',
        type: 'page',
        icon: 'person_outline',
        pageName: 'About',
        tags: ['navigation', 'about', 'bio'],
        timestamp: Date.now(),
        wordCount: 12
      },
      {
        id: 'nav-resume',
        title: 'Resume',
        description: 'My professional background, experience, education, and skills',
        content: 'resume cv curriculum vitae experience professional career skills education work history qualifications',
        route: '/resume',
        type: 'page',
        icon: 'description',
        pageName: 'Resume',
        tags: ['navigation', 'resume', 'cv'],
        timestamp: Date.now(),
        wordCount: 12
      },
      {
        id: 'nav-contact',
        title: 'Contact',
        description: 'Get in touch with me for collaboration, work opportunities, or questions',
        content: 'contact email reach message connect hire work together get in touch collaboration opportunities',
        route: '/contact',
        type: 'page',
        icon: 'contact_mail',
        pageName: 'Contact',
        tags: ['navigation', 'contact', 'email'],
        timestamp: Date.now(),
        wordCount: 12
      },
      {
        id: 'nav-guestbook',
        title: 'Guestbook',
        description: 'Leave a message, share your thoughts, or say hello',
        content: 'guestbook messages comments visitors feedback testimonials sign hello thoughts',
        route: '/guestbook',
        type: 'page',
        icon: 'book',
        pageName: 'Guestbook',
        tags: ['navigation', 'guestbook', 'messages'],
        timestamp: Date.now(),
        wordCount: 10
      }
    ];
  }

  /**
   * Index Home page specific content
   */
  private indexHomePage(): SearchableContent[] {
    return [
      {
        id: 'home-hero',
        title: 'Full-Stack Developer & Engineer',
        description: 'Building modern web applications with cutting-edge technologies',
        content: 'full-stack developer engineer software programmer web development modern applications angular typescript nodejs react vue frontend backend cloud aws azure devops ci cd',
        route: '/',
        type: 'section',
        icon: 'code',
        pageName: 'Home',
        sectionName: 'Hero',
        tags: ['developer', 'engineer', 'full-stack'],
        timestamp: Date.now(),
        wordCount: 20
      },
      {
        id: 'home-tech-stack',
        title: 'Technology Stack',
        description: 'Expertise in modern web technologies and frameworks',
        content: 'angular typescript javascript nodejs express nestjs react vue svelte html css scss tailwind bootstrap material design mongodb postgresql mysql prisma typeorm graphql rest api microservices docker kubernetes',
        route: '/',
        type: 'section',
        icon: 'construction',
        pageName: 'Home',
        sectionName: 'Tech Stack',
        tags: ['skills', 'technologies', 'stack'],
        timestamp: Date.now(),
        wordCount: 30
      },
      {
        id: 'home-specialties',
        title: 'Specializations',
        description: 'Areas of expertise and focus',
        content: 'frontend development backend development full-stack development responsive design progressive web apps pwa single page applications spa server side rendering ssr static site generation ssg performance optimization accessibility web components state management rxjs ngrx redux',
        route: '/',
        type: 'section',
        icon: 'star',
        pageName: 'Home',
        sectionName: 'Specialties',
        tags: ['specializations', 'expertise', 'focus'],
        timestamp: Date.now(),
        wordCount: 35
      }
    ];
  }

  /**
   * Index About page content
   */
  private indexAboutPage(): SearchableContent[] {
    return [
      {
        id: 'about-intro',
        title: 'About Me',
        description: 'My journey in software development and engineering',
        content: 'passionate developer engineer software development journey career path learning growth continuous improvement problem solving creative solutions innovation technology enthusiast',
        route: '/about',
        type: 'section',
        icon: 'person',
        pageName: 'About',
        sectionName: 'Introduction',
        tags: ['about', 'bio', 'introduction'],
        timestamp: Date.now(),
        wordCount: 20
      },
      {
        id: 'about-experience',
        title: 'Professional Experience',
        description: 'Work history and career achievements',
        content: 'senior analyst dxc technology enterprise applications architecture design development implementation agile scrum team collaboration leadership mentoring code review best practices quality assurance testing deployment',
        route: '/about',
        type: 'section',
        icon: 'work',
        pageName: 'About',
        sectionName: 'Experience',
        tags: ['experience', 'career', 'professional'],
        timestamp: Date.now(),
        wordCount: 25
      },
      {
        id: 'about-education',
        title: 'Education & Learning',
        description: 'Academic background and continuous learning journey',
        content: 'education degree computer science engineering learning courses certifications online learning udemy coursera pluralsight books documentation self-taught continuous education growth mindset',
        route: '/about',
        type: 'section',
        icon: 'school',
        pageName: 'About',
        sectionName: 'Education',
        tags: ['education', 'learning', 'certifications'],
        timestamp: Date.now(),
        wordCount: 22
      }
    ];
  }

  /**
   * Index Projects page content
   */
  private indexProjectsPage(): SearchableContent[] {
    return [
      {
        id: 'project-portfolio',
        title: 'Portfolio Website',
        description: 'Personal portfolio built with Angular and modern web technologies',
        content: 'portfolio website angular 20 material design glassmorphism responsive design mobile first progressive web app pwa server side rendering ssr seo optimized accessibility lighthouse performance typescript scss rxjs signals standalone components',
        route: '/projects',
        type: 'project',
        icon: 'web',
        pageName: 'Projects',
        sectionName: 'Featured Projects',
        tags: ['portfolio', 'angular', 'web', 'personal'],
        timestamp: Date.now(),
        wordCount: 30
      },
      {
        id: 'project-enterprise',
        title: 'Enterprise Applications',
        description: 'Large-scale business applications and systems',
        content: 'enterprise applications business solutions crm erp inventory management reporting dashboards analytics data visualization charts graphs tables forms validation authentication authorization role based access control rbac multi-tenant architecture',
        route: '/projects',
        type: 'project',
        icon: 'business',
        pageName: 'Projects',
        sectionName: 'Professional Projects',
        tags: ['enterprise', 'business', 'applications'],
        timestamp: Date.now(),
        wordCount: 32
      }
    ];
  }

  /**
   * Index Resume page content
   */
  private indexResumePage(): SearchableContent[] {
    return [
      {
        id: 'resume-skills',
        title: 'Technical Skills',
        description: 'Programming languages, frameworks, and tools',
        content: 'typescript javascript python java angular react vue nodejs express nestjs mongodb postgresql docker kubernetes git github gitlab ci cd jenkins terraform aws azure gcp linux windows debugging testing jest jasmine cypress selenium agile scrum kanban',
        route: '/resume',
        type: 'section',
        icon: 'engineering',
        pageName: 'Resume',
        sectionName: 'Skills',
        tags: ['skills', 'technical', 'programming'],
        timestamp: Date.now(),
        wordCount: 35
      },
      {
        id: 'resume-work',
        title: 'Work Experience',
        description: 'Professional work history and achievements',
        content: 'dxc technology senior analyst developer full-stack development team lead project management agile methodologies client communication requirements gathering solution design implementation testing deployment maintenance support',
        route: '/resume',
        type: 'section',
        icon: 'work_history',
        pageName: 'Resume',
        sectionName: 'Experience',
        tags: ['experience', 'work', 'career'],
        timestamp: Date.now(),
        wordCount: 25
      }
    ];
  }

  /**
   * Index Contact page content
   */
  private indexContactPage(): SearchableContent[] {
    return [
      {
        id: 'contact-info',
        title: 'Contact Information',
        description: 'Ways to reach out and connect',
        content: 'email contact form message inquiry collaboration opportunities hire freelance consulting mentoring code review technical interview github linkedin twitter social media professional networking',
        route: '/contact',
        type: 'section',
        icon: 'alternate_email',
        pageName: 'Contact',
        sectionName: 'Contact Info',
        tags: ['contact', 'email', 'social'],
        timestamp: Date.now(),
        wordCount: 22
      },
      {
        id: 'contact-social',
        title: 'Social Media & Professional Networks',
        description: 'Connect on various platforms',
        content: 'github repositories open source contributions linkedin professional network twitter tech community stackoverflow developer forums discord slack telegram code sharing collaboration networking',
        route: '/contact',
        type: 'section',
        icon: 'share',
        pageName: 'Contact',
        sectionName: 'Social Media',
        tags: ['social', 'github', 'linkedin'],
        timestamp: Date.now(),
        wordCount: 20
      }
    ];
  }

  /**
   * Index Blog content (expandable with actual posts)
   */
  private indexBlogContent(): SearchableContent[] {
    return [
      {
        id: 'blog-angular-practices',
        title: 'Angular Best Practices 2025',
        description: 'Modern Angular development patterns and techniques',
        content: 'angular best practices 2025 signals standalone components reactive programming rxjs state management ngrx effect zone less change detection performance optimization lazy loading code splitting tree shaking bundle size ssr ssg hydration',
        route: '/blog',
        type: 'blog-post',
        icon: 'article',
        pageName: 'Blog',
        sectionName: 'Articles',
        tags: ['angular', 'best-practices', 'tutorial'],
        timestamp: Date.now(),
        wordCount: 35
      },
      {
        id: 'blog-typescript-tips',
        title: 'TypeScript Tips & Advanced Patterns',
        description: 'Level up your TypeScript skills',
        content: 'typescript advanced tips tricks generics utility types conditional types mapped types template literal types type guards narrowing inference decorators modules namespaces strict mode compiler options tsconfig performance patterns',
        route: '/blog',
        type: 'blog-post',
        icon: 'article',
        pageName: 'Blog',
        sectionName: 'Articles',
        tags: ['typescript', 'tips', 'advanced'],
        timestamp: Date.now(),
        wordCount: 30
      },
      {
        id: 'blog-mental-models',
        title: 'Mental Models for Developers',
        description: 'Thinking frameworks for better problem solving',
        content: 'mental models thinking frameworks problem solving decision making first principles thinking systems thinking complexity theory abstraction decomposition pattern recognition debugging methodology test driven development code organization architecture design patterns solid principles clean code',
        route: '/blog',
        type: 'blog-post',
        icon: 'psychology',
        pageName: 'Blog',
        sectionName: 'Articles',
        tags: ['mental-models', 'thinking', 'problem-solving'],
        timestamp: Date.now(),
        wordCount: 32
      }
    ];
  }

  /**
   * Check if content needs re-indexing
   */
  public needsReindexing(): boolean {
    const stats = this.searchIndexService.getIndexStats();
    
    // Re-index if no content or if index is older than 7 days
    if (stats.totalItems === 0) {
      return true;
    }

    if (stats.lastUpdated) {
      const daysSinceUpdate = (Date.now() - stats.lastUpdated) / (1000 * 60 * 60 * 24);
      return daysSinceUpdate > 7;
    }

    return true;
  }
}
