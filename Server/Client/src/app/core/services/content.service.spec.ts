import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ContentService } from './content.service';
import { BlogPost, BlogTag } from '../models/api.models';

describe('ContentService', () => {
  let service: ContentService;
  let httpMock: HttpTestingController;

  const mockPost: BlogPost = {
    id: '1',
    title: 'Test Post',
    slug: 'test-post',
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
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideZonelessChangeDetection(),
        ContentService
      ]
    });
    service = TestBed.inject(ContentService);
    httpMock = TestBed.inject(HttpTestingController);
    
    // Handle constructor's loadInitialData() calls
    const postsReq = httpMock.expectOne('https://localhost:7001/api/posts');
    postsReq.flush([]);
    const tagsReq = httpMock.expectOne('https://localhost:7001/api/tags');
    tagsReq.flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all posts', () => {
    service.getAllPosts().subscribe(posts => {
      expect(posts).toEqual([mockPost]);
    });

    const req = httpMock.expectOne('https://localhost:7001/api/posts');
    expect(req.request.method).toBe('GET');
    req.flush([mockPost]);
  });

  it('should get post by slug', () => {
    service.getPostBySlug('test-post').subscribe(post => {
      expect(post).toEqual(mockPost);
    });

    const req = httpMock.expectOne('https://localhost:7001/api/posts/test-post');
    expect(req.request.method).toBe('GET');
    req.flush(mockPost);
  });

  it('should generate slug from title', () => {
    const slug = service.generateSlug('Test Title With Spaces');
    expect(slug).toBe('test-title-with-spaces');
  });

  it('should process markdown', () => {
    const markdown = '# Test Header';
    const html = service.processMarkdown(markdown);
    expect(html).toContain('<h1');
  });
});

