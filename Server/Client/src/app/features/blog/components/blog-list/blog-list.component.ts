import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ContentService, BlogPost, BlogTag } from '../../../../core/services/content.service';
import { SEOService } from '../../../../core/services/seo.service';
import { AnimationService } from '../../../../core/services/animation.service';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="blog-container">
      <header class="blog-header glass-card-hero">
        <h1>{{ pageTitle }}</h1>
        <p class="blog-subtitle">{{ pageDescription }}</p>
      </header>

      <div class="blog-filters glass-card-small" *ngIf="tags.length > 0">
        <h3>Filter by tags:</h3>
        <div class="tag-list">
          <a [routerLink]="['/blog']" 
             class="tag-item glass-tag"
             [class.active]="!currentTag">
            All Posts
          </a>
          <a *ngFor="let tag of tags" 
             [routerLink]="['/blog/tag', tag.slug]"
             class="tag-item glass-tag"
             [class.active]="currentTag === tag.slug"
             [style.background-color]="tag.color">
            {{ tag.name }}
          </a>
        </div>
      </div>

      <div class="posts-grid" *ngIf="posts.length > 0">
        <article *ngFor="let post of posts; trackBy: trackBySlug" 
                 class="post-card glass-card-small"
                 [class.featured]="post.featured">
          
          <div class="post-image" *ngIf="post.image">
            <img [src]="post.image" [alt]="post.title" loading="lazy">
            <div class="post-overlay" *ngIf="post.featured">
              <span class="featured-badge">Featured</span>
            </div>
          </div>

          <div class="post-content">
            <div class="post-meta">
              <span class="post-date">{{ formatDate(post.publishedAt || post.createdAt) }}</span>
              <span class="post-author">by {{ post.author.name }}</span>
            </div>

            <h2 class="post-title">
              <a [routerLink]="['/blog', post.slug]" class="post-link">{{ post.title }}</a>
            </h2>

            <p class="post-excerpt" *ngIf="post.excerpt">
              {{ post.excerpt }}
            </p>

            <div class="post-tags" *ngIf="post.tags.length > 0">
              <span *ngFor="let tag of post.tags" 
                    class="post-tag"
                    [style.background-color]="tag.color">
                {{ tag.name }}
              </span>
            </div>

            <a [routerLink]="['/blog', post.slug]" class="read-more post-link">
              Read More →
            </a>
          </div>
        </article>
      </div>

      <div class="empty-state glass-card-small" *ngIf="posts.length === 0 && !loading">
        <h3>No posts found</h3>
        <p>{{ currentTag ? 'No posts found for this tag.' : 'No blog posts available yet.' }}</p>
        <a routerLink="/blog" *ngIf="currentTag" class="btn-primary">
          View All Posts
        </a>
      </div>

      <div class="posts-grid" *ngIf="loading">
        <article class="post-card glass-card-small skeleton-card" *ngFor="let i of [1,2,3,4,5,6]">
          <div class="post-image skeleton-image"></div>
          <div class="post-content">
            <div class="post-meta">
              <span class="skeleton-text skeleton-date"></span>
              <span class="skeleton-text skeleton-author"></span>
            </div>
            <h2 class="post-title">
              <span class="skeleton-text skeleton-title"></span>
            </h2>
            <p class="post-excerpt">
              <span class="skeleton-text skeleton-line"></span>
              <span class="skeleton-text skeleton-line"></span>
              <span class="skeleton-text skeleton-line short"></span>
            </p>
            <div class="post-tags">
              <span class="skeleton-text skeleton-tag"></span>
              <span class="skeleton-text skeleton-tag"></span>
            </div>
          </div>
        </article>
      </div>
    </div>
  `,
  styleUrls: ['./blog-list.component.scss']
})
export class BlogListComponent implements OnInit, OnDestroy {
  posts: BlogPost[] = [];
  tags: BlogTag[] = [];
  currentTag: string | null = null;
  loading = true;
  pageTitle = 'Blog';
  pageDescription = 'Latest articles and tutorials';

  private destroy$ = new Subject<void>();

  constructor(
    private contentService: ContentService,
    private seoService: SEOService,
    private animationService: AnimationService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.currentTag = params['slug'] || null;
      this.updatePageInfo();
      this.loadPosts();
    });

    this.loadTags();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updatePageInfo(): void {
    if (this.currentTag) {
      this.pageTitle = `Blog - ${this.currentTag}`;
      this.pageDescription = `Articles tagged with "${this.currentTag}"`;
    } else {
      this.pageTitle = 'Blog';
      this.pageDescription = 'Latest articles and tutorials';
    }

    this.updateSEO();
  }

  private updateSEO(): void {
    this.seoService.updateSEO({
      title: this.pageTitle,
      description: this.pageDescription,
      url: `/blog${this.currentTag ? `/tag/${this.currentTag}` : ''}`,
      type: 'website'
    });
  }

  private loadPosts(): void {
    this.loading = true;
    
    const loadPosts$ = this.currentTag 
      ? this.contentService.getPostsByTag(this.currentTag)
      : this.contentService.getAllPosts(true);

    loadPosts$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
        // Animate blog list pieces when posts are available
        setTimeout(() => {
          const header = document.querySelector('.blog-header') as HTMLElement | null;
          if (header) this.animationService.animateOnScrollWithMotion(header, { opacity: [0,1], y: [18,0] }, { duration: 0.6, easing: 'ease-out' }, 0).subscribe();

          const filters = Array.from(document.querySelectorAll('.blog-filters, .tag-item')) as HTMLElement[];
          if (filters.length) this.animationService.staggerWithMotion(filters, { opacity: [0,1], y: [12,0] }, { duration: 0.45 }, 40);

          const posts = Array.from(document.querySelectorAll('.posts-grid .post-card')) as HTMLElement[];
          if (posts.length) this.animationService.staggerWithMotion(posts, { opacity: [0,1], y: [20,0] }, { duration: 0.55, easing: 'ease-out' }, 70);

          const empties = Array.from(document.querySelectorAll('.blog-container .glass-card-small')) as HTMLElement[];
          if (empties.length && posts.length === 0) {
            this.animationService.staggerWithMotion(empties, { opacity: [0,1], y: [12,0] }, { duration: 0.5 }, 80);
          }
        }, 20);
      },
      error: (error) => {
        console.error('Error loading posts:', error);
        this.loading = false;
      }
    });
  }

  private loadTags(): void {
    this.contentService.getAllTags()
      .pipe(takeUntil(this.destroy$))
      .subscribe(tags => {
        this.tags = tags;
      });
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  trackBySlug(index: number, post: BlogPost): string {
    return post.slug;
  }
}