import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { of } from 'rxjs';

import { BlogPostComponent } from './blog-post.component';
import { ContentService } from '../../../../core/services/content.service';
import { SEOService } from '../../../../core/services/seo.service';
import { AnimationService } from '../../../../core/services/animation.service';
import { ActivatedRoute, provideRouter } from '@angular/router';

describe('BlogPostComponent', () => {
  let component: BlogPostComponent;
  let fixture: ComponentFixture<BlogPostComponent>;

  const mockPost = {
    slug: 'test-post',
    title: 'Test Post',
    content: 'This is some sample content used for testing.',
    author: { name: 'Author' },
    tags: [],
    createdAt: new Date(),
    updatedAt: new Date()
  } as any;

  const mockContentService: Partial<ContentService> = {
    getPostBySlug: () => of(mockPost),
    processMarkdown: (s: string) => s,
    extractExcerpt: (s: string) => s.slice(0, 50)
  };

  const mockSEO: Partial<SEOService> = { updateSEO: () => {}, generateStructuredData: () => {} };
  const mockAnimation: Partial<AnimationService> = { 
    animateOnScroll: () => of(null) as any,
    animateOnScrollWithMotion: () => of(true)
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogPostComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ContentService, useValue: mockContentService },
        { provide: SEOService, useValue: mockSEO },
        { provide: AnimationService, useValue: mockAnimation },
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ slug: 'test-post' }) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BlogPostComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load a post and set processedContent', () => {
    expect(component.post).toBeTruthy();
    expect(component.processedContent).toContain('sample content');
  });

  it('should estimate reading time and format date', () => {
    const minutes = component.estimateReadingTime('one two three four five');
    expect(typeof minutes).toBe('number');
    expect(component.formatDate(new Date())).toContain(',');
  });
});

