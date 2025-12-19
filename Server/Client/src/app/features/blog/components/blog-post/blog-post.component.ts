import { Component, OnInit, OnDestroy, ElementRef, ViewChild, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ContentService, BlogPost } from '../../../../core/services/content.service';
import { SEOService } from '../../../../core/services/seo.service';
import { AnimationService } from '../../../../core/services/animation.service';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <article class="blog-post glass-card" *ngIf="post" #articleElement>
      <header class="post-header">
        <div class="post-meta">
          <span class="post-date">{{ formatDate(post.publishedAt || post.createdAt) }}</span>
          <span class="post-author">by {{ post.author.name }}</span>
          <span class="reading-time">{{ estimateReadingTime(post.content) }} min read</span>
        </div>

        <h1 class="post-title">{{ post.title }}</h1>

        <div class="post-image" *ngIf="post.image">
          <img [src]="post.image" [alt]="post.title">
        </div>

        <div class="post-tags" *ngIf="post.tags.length > 0">
          <a *ngFor="let tag of post.tags" 
             [routerLink]="['/blog/tag', tag.slug]"
             class="post-tag"
             [style.background-color]="tag.color">
            {{ tag.name }}
          </a>
        </div>
      </header>

      <div class="post-content" 
           [innerHTML]="processedContent"
           #contentElement>
      </div>

      <footer class="post-footer">
        <div class="author-info">
          <div class="author-avatar" *ngIf="post.author.avatar">
            <img [src]="post.author.avatar" [alt]="post.author.name">
          </div>
          <div class="author-details">
            <h4>{{ post.author.name }}</h4>
            <p>Article author</p>
          </div>
        </div>

        <div class="share-buttons">
          <h4>Share this article</h4>
          <div class="share-links">
            <a [href]="getTwitterShareUrl()" target="_blank" rel="noopener" class="share-btn twitter">
              Twitter
            </a>
            <a [href]="getLinkedInShareUrl()" target="_blank" rel="noopener" class="share-btn linkedin">
              LinkedIn
            </a>
            <a [href]="getFacebookShareUrl()" target="_blank" rel="noopener" class="share-btn facebook">
              Facebook
            </a>
            <button (click)="copyToClipboard()" class="share-btn copy">
              {{ copied ? 'Copied!' : 'Copy Link' }}
            </button>
          </div>
        </div>
      </footer>

      <nav class="post-navigation">
        <a routerLink="/blog" class="back-to-blog">
          ← Back to Blog
        </a>
      </nav>
    </article>

    <div class="loading-state" *ngIf="loading">
      <div class="spinner"></div>
      <p>Loading article...</p>
    </div>

    <div class="error-state" *ngIf="error">
      <h2>Article Not Found</h2>
      <p>The article you're looking for doesn't exist or has been removed.</p>
      <a routerLink="/blog" class="btn-primary">Browse All Articles</a>
    </div>
  `,
  styleUrls: ['./blog-post.component.scss']
})
export class BlogPostComponent implements OnInit, OnDestroy {
  @ViewChild('articleElement') articleElement!: ElementRef;
  @ViewChild('contentElement') contentElement!: ElementRef;

  post: BlogPost | null = null;
  processedContent = '';
  loading = true;
  error = false;
  copied = false;
  currentUrl = '';

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private contentService: ContentService,
    private seoService: SEOService,
    private animationService: AnimationService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Avoid accessing window during SSR
    this.currentUrl = isPlatformBrowser(this.platformId) ? window.location.href : '';
  }

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const slug = params['slug'];
      if (slug) {
        this.loadPost(slug);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPost(slug: string): void {
    this.loading = true;
    this.error = false;

    this.contentService.getPostBySlug(slug)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (post) => {
          this.post = post;
          this.processedContent = this.contentService.processMarkdown(post.content);
          this.updateSEO();
          this.loading = false;

          // Setup scroll animations after content loads
          setTimeout(() => this.setupAnimations(), 100);
        },
        error: (error) => {
          console.error('Error loading post:', error);
          this.error = true;
          this.loading = false;
        }
      });
  }

  private updateSEO(): void {
    if (!this.post) return;

    this.seoService.updateSEO({
      title: this.post.metaTitle || this.post.title,
      description: this.post.metaDescription || this.post.excerpt || this.contentService.extractExcerpt(this.post.content),
      url: `/blog/${this.post.slug}`,
      type: 'article',
      image: this.post.image,
      publishedTime: this.post.publishedAt?.toISOString(),
      modifiedTime: this.post.updatedAt.toISOString()
    });

    // Generate structured data
    this.seoService.generateStructuredData('BlogPosting', {
      title: this.post.title,
      description: this.post.metaDescription || this.post.excerpt,
      image: this.post.image,
      publishedTime: this.post.publishedAt?.toISOString(),
      modifiedTime: this.post.updatedAt.toISOString(),
      author: this.post.author.name
    });
  }

  private setupAnimations(): void {
    if (this.articleElement) {
      // Use motion-based animation for the article entrance
      this.animationService.animateOnScrollWithMotion(this.articleElement, { opacity: [0,1], y: [18,0] }, { duration: 0.6, easing: 'ease-out' }, 0).subscribe();
      // Also animate major subsections inside content with a small stagger
      setTimeout(() => {
        try {
          const nodes = Array.from(this.contentElement?.nativeElement.querySelectorAll('h2, h3, p, .figure, .code-block') || []) as HTMLElement[];
          if (nodes.length) {
            this.animationService.staggerWithMotion(nodes, { opacity: [0,1], y: [10,0] }, { duration: 0.42 }, 50);
          }
        } catch (e) {
          // ignore
        }
      }, 90);
    }
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  estimateReadingTime(content: string): number {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  }

  // Share functionality
  getTwitterShareUrl(): string {
    const text = encodeURIComponent(`Check out this article: ${this.post?.title}`);
    const url = encodeURIComponent(this.currentUrl);
    return `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
  }

  getLinkedInShareUrl(): string {
    const url = encodeURIComponent(this.currentUrl);
    return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  }

  getFacebookShareUrl(): string {
    const url = encodeURIComponent(this.currentUrl);
    return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  }

  async copyToClipboard(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.currentUrl);
      this.copied = true;
      setTimeout(() => {
        this.copied = false;
      }, 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }
}