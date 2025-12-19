import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { of } from 'rxjs';

import { BlogListComponent } from './blog-list.component';
import { ContentService } from '../../../../core/services/content.service';
import { SEOService } from '../../../../core/services/seo.service';
import { AnimationService } from '../../../../core/services/animation.service';
import { ActivatedRoute } from '@angular/router';
import { BlogPost } from '../../../../core/models/api.models';

describe('BlogListComponent', () => {
  let component: BlogListComponent;
  let fixture: ComponentFixture<BlogListComponent>;

  const mockPosts: BlogPost[] = [
    {
      id: '1',
      slug: 'test-post',
      title: 'Test Post',
      content: 'Test content',
      published: true,
      featured: false,
      authorId: '1',
      author: {
        id: '1',
        name: 'Test Author',
        email: 'test@example.com',
        provider: 'Local',
        role: 'Admin',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const mockContentService: Partial<ContentService> = {
    getAllPosts: () => of(mockPosts),
    getAllTags: () => of([]),
    getPostsByTag: (tag: string) => of([])
  };

  const mockSEO: Partial<SEOService> = { updateSEO: () => {} };
  const mockAnimation: Partial<AnimationService> = { animateOnScroll: () => of(null) as any };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogListComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ContentService, useValue: mockContentService },
        { provide: SEOService, useValue: mockSEO },
        { provide: AnimationService, useValue: mockAnimation },
        { provide: ActivatedRoute, useValue: { params: of({}) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BlogListComponent);
    component = fixture.componentInstance as unknown as BlogListComponent;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load posts and set posts array', () => {
    expect(Array.isArray(component.posts)).toBeTrue();
  });

  it('should format dates and track by slug', () => {
    expect(component.formatDate(new Date())).toContain(',');
    const slug = component.trackBySlug(0, { slug: 'abc' } as any);
    expect(slug).toBe('abc');
  });
});

