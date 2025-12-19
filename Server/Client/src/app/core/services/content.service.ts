import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import * as Prism from 'prismjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PaginatedResponse, BlogPost, BlogTag, CreateBlogPostRequest, UpdateBlogPostRequest } from '../models/api.models';

// Re-export types for components
export type { BlogPost, BlogTag } from '../models/api.models';

export interface BlogPostFrontmatter {
  title: string;
  description?: string;
  date?: string;
  tags?: string[];
  image?: string;
  featured?: boolean;
  published?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ContentService {
  private readonly API_URL = `${environment.apiUrl}`;
  private postsSubject = new BehaviorSubject<BlogPost[]>([]);
  private tagsSubject = new BehaviorSubject<BlogTag[]>([]);

  public posts$ = this.postsSubject.asObservable();
  public tags$ = this.tagsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.setupMarked();
    this.loadInitialData();
  }

  private setupMarked(): void {
    marked.use(
      markedHighlight({
        langPrefix: 'hljs language-',
        highlight(code, lang) {
          const language = Prism.languages[lang];
          if (language) {
            return Prism.highlight(code, language, lang);
          } else {
            return code;
          }
        }
      })
    );

    // Configure marked options
    marked.setOptions({
      breaks: true,
      gfm: true,
    });
  }

  private loadInitialData(): void {
    this.getAllPosts().subscribe();
    this.getAllTags().subscribe();
  }

  // Blog Posts
  getAllPosts(published?: boolean): Observable<BlogPost[]> {
    let params: Record<string, string> = {};
    if (published !== undefined) {
      params['published'] = published.toString();
    }
    
    return this.http.get<BlogPost[]>(`${this.API_URL}/posts`, { params })
      .pipe(
        tap(posts => this.postsSubject.next(posts))
      );
  }

  getPostBySlug(slug: string): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.API_URL}/posts/${slug}`);
  }

  getFeaturedPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.API_URL}/posts/featured`);
  }

  getPostsByTag(tagSlug: string): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.API_URL}/posts/tag/${tagSlug}`);
  }

  createPost(postData: Partial<BlogPost>): Observable<BlogPost> {
    return this.http.post<BlogPost>(`${this.API_URL}/posts`, postData)
      .pipe(
        tap(() => this.getAllPosts().subscribe())
      );
  }

  updatePost(id: string, postData: Partial<BlogPost>): Observable<BlogPost> {
    return this.http.put<BlogPost>(`${this.API_URL}/posts/${id}`, postData)
      .pipe(
        tap(() => this.getAllPosts().subscribe())
      );
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/posts/${id}`)
      .pipe(
        tap(() => this.getAllPosts().subscribe())
      );
  }

  // Tags
  getAllTags(): Observable<BlogTag[]> {
    return this.http.get<BlogTag[]>(`${this.API_URL}/tags`)
      .pipe(
        tap(tags => this.tagsSubject.next(tags))
      );
  }

  createTag(tagData: Partial<BlogTag>): Observable<BlogTag> {
    return this.http.post<BlogTag>(`${this.API_URL}/tags`, tagData)
      .pipe(
        tap(() => this.getAllTags().subscribe())
      );
  }

  // Markdown Processing
  processMarkdown(markdown: string): string {
    return marked(markdown) as string;
  }

  extractExcerpt(content: string, maxLength: number = 200): string {
    const plainText = content.replace(/<[^>]*>/g, '');
    return plainText.length > maxLength 
      ? plainText.substring(0, maxLength) + '...'
      : plainText;
  }

  // Search functionality
  searchPosts(query: string): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.API_URL}/posts/search`, {
      params: { q: query }
    });
  }

  // File-based content (for static markdown files)
  loadMarkdownFile(filePath: string): Observable<string> {
    return this.http.get(filePath, { responseType: 'text' });
  }

  parseMarkdownWithFrontmatter(content: string): {
    frontmatter: BlogPostFrontmatter;
    content: string;
  } {
    const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
    const match = content.match(frontmatterRegex);

    if (!match) {
      return {
        frontmatter: {} as BlogPostFrontmatter,
        content: content
      };
    }

    const frontmatterYaml = match[1];
    const markdownContent = match[2];

    // Simple YAML parser (you might want to use a proper YAML library)
    const frontmatter: any = {};
    frontmatterYaml.split('\n').forEach(line => {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();
        
        // Parse arrays
        if (value.startsWith('[') && value.endsWith(']')) {
          frontmatter[key] = value.slice(1, -1).split(',').map(item => item.trim().replace(/['"]/g, ''));
        } else {
          frontmatter[key] = value.replace(/['"]/g, '');
        }
      }
    });

    return {
      frontmatter: frontmatter as BlogPostFrontmatter,
      content: markdownContent
    };
  }

  // Utility methods
  generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  validateSlug(slug: string): Observable<boolean> {
    return this.http.get<{ available: boolean }>(`${this.API_URL}/posts/validate-slug/${slug}`)
      .pipe(
        map(response => response.available)
      );
  }
}