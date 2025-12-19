import { Injectable } from '@angular/core';
import Fuse from 'fuse.js';

/**
 * Represents a searchable content item with detailed metadata
 */
export interface SearchableContent {
  id: string;
  title: string;
  description: string;
  content: string; // The actual text content
  route: string;
  type: 'page' | 'section' | 'paragraph' | 'code' | 'list' | 'blog-post' | 'project';
  icon?: string;
  pageName: string; // Which page this content belongs to
  sectionName?: string; // Which section within the page
  tags?: string[]; // Additional metadata tags
  timestamp?: number; // When this was indexed
  wordCount?: number;
}

/**
 * Search result with relevance scoring and context
 */
export interface SearchResultItem {
  id: string;
  title: string;
  description: string;
  content: string;
  route: string;
  type: string;
  icon: string;
  pageName: string;
  sectionName?: string;
  matchedText: string; // The exact text that matched
  contextBefore?: string; // Text before the match
  contextAfter?: string; // Text after the match
  score: number; // Relevance score (0-1, lower is better)
  highlights?: string[]; // Highlighted matched terms
}

/**
 * Service for managing search indexes and providing intelligent search
 */
@Injectable({
  providedIn: 'root'
})
export class SearchIndexService {
  private searchIndex: SearchableContent[] = [];
  private fuseInstance: Fuse<SearchableContent> | null = null;
  private readonly STORAGE_KEY = 'portfolio_search_index';
  private readonly INDEX_VERSION = 1;

  constructor() {
    this.loadIndexFromStorage();
  }

  /**
   * Initialize the search index with content
   */
  public initializeIndex(content: SearchableContent[]): void {
    this.searchIndex = content;
    this.buildFuseIndex();
    this.saveIndexToStorage();
  }

  /**
   * Add or update content in the index
   */
  public addContent(content: SearchableContent): void {
    const existingIndex = this.searchIndex.findIndex(item => item.id === content.id);
    
    if (existingIndex !== -1) {
      this.searchIndex[existingIndex] = content;
    } else {
      this.searchIndex.push(content);
    }
    
    this.buildFuseIndex();
    this.saveIndexToStorage();
  }

  /**
   * Add multiple content items
   */
  public addMultipleContent(contents: SearchableContent[]): void {
    contents.forEach(content => {
      const existingIndex = this.searchIndex.findIndex(item => item.id === content.id);
      if (existingIndex !== -1) {
        this.searchIndex[existingIndex] = content;
      } else {
        this.searchIndex.push(content);
      }
    });
    
    this.buildFuseIndex();
    this.saveIndexToStorage();
  }

  /**
   * Remove content from the index
   */
  public removeContent(contentId: string): void {
    this.searchIndex = this.searchIndex.filter(item => item.id !== contentId);
    this.buildFuseIndex();
    this.saveIndexToStorage();
  }

  /**
   * Search the index with fuzzy matching
   */
  public search(query: string, options?: {
    maxResults?: number;
    threshold?: number;
    searchTypes?: string[];
  }): SearchResultItem[] {
    if (!query.trim() || !this.fuseInstance) {
      return [];
    }

    const maxResults = options?.maxResults || 10;
    const threshold = options?.threshold || 0.4;
    
    // Update Fuse threshold if different
    if (this.fuseInstance && threshold !== 0.4) {
      this.buildFuseIndex(threshold);
    }

    let results = this.fuseInstance.search(query);

    // Filter by type if specified
    if (options?.searchTypes && options.searchTypes.length > 0) {
      results = results.filter(result => 
        options.searchTypes!.includes(result.item.type)
      );
    }

    // Convert to SearchResultItem with context
    return results
      .slice(0, maxResults)
      .map(result => this.createSearchResult(result.item, query, result.score || 0));
  }

  /**
   * Get all indexed content
   */
  public getAllContent(): SearchableContent[] {
    return [...this.searchIndex];
  }

  /**
   * Get content by type
   */
  public getContentByType(type: string): SearchableContent[] {
    return this.searchIndex.filter(item => item.type === type);
  }

  /**
   * Get content by page
   */
  public getContentByPage(pageName: string): SearchableContent[] {
    return this.searchIndex.filter(item => 
      item.pageName.toLowerCase() === pageName.toLowerCase()
    );
  }

  /**
   * Clear the entire index
   */
  public clearIndex(): void {
    this.searchIndex = [];
    this.fuseInstance = null;
    this.clearStorage();
  }

  /**
   * Get index statistics
   */
  public getIndexStats(): {
    totalItems: number;
    totalWords: number;
    byType: Record<string, number>;
    byPage: Record<string, number>;
    lastUpdated: number | null;
  } {
    const stats = {
      totalItems: this.searchIndex.length,
      totalWords: this.searchIndex.reduce((sum, item) => sum + (item.wordCount || 0), 0),
      byType: {} as Record<string, number>,
      byPage: {} as Record<string, number>,
      lastUpdated: null as number | null
    };

    this.searchIndex.forEach(item => {
      // Count by type
      stats.byType[item.type] = (stats.byType[item.type] || 0) + 1;
      
      // Count by page
      stats.byPage[item.pageName] = (stats.byPage[item.pageName] || 0) + 1;
      
      // Get latest timestamp
      if (item.timestamp && (!stats.lastUpdated || item.timestamp > stats.lastUpdated)) {
        stats.lastUpdated = item.timestamp;
      }
    });

    return stats;
  }

  /**
   * Build or rebuild the Fuse.js index
   */
  private buildFuseIndex(threshold = 0.4): void {
    this.fuseInstance = new Fuse(this.searchIndex, {
      keys: [
        { name: 'title', weight: 3 },
        { name: 'description', weight: 2 },
        { name: 'content', weight: 1.5 },
        { name: 'tags', weight: 1 },
        { name: 'sectionName', weight: 1.2 }
      ],
      threshold: threshold,
      ignoreLocation: true,
      includeScore: true,
      minMatchCharLength: 2,
      shouldSort: true,
      findAllMatches: true
    });
  }

  /**
   * Create a search result with context extraction
   */
  private createSearchResult(
    item: SearchableContent,
    query: string,
    score: number
  ): SearchResultItem {
    const matchContext = this.extractMatchContext(item, query);
    
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      content: item.content,
      route: item.route,
      type: item.type,
      icon: item.icon || this.getDefaultIcon(item.type),
      pageName: item.pageName,
      sectionName: item.sectionName,
      matchedText: matchContext.matchedText,
      contextBefore: matchContext.contextBefore,
      contextAfter: matchContext.contextAfter,
      score: score,
      highlights: this.extractHighlights(item, query)
    };
  }

  /**
   * Extract context around the matched text
   */
  private extractMatchContext(item: SearchableContent, query: string): {
    matchedText: string;
    contextBefore?: string;
    contextAfter?: string;
  } {
    const queryLower = query.toLowerCase();
    const contextLength = 60; // Characters before/after match

    // Check title first
    if (item.title.toLowerCase().includes(queryLower)) {
      return {
        matchedText: item.title,
        contextBefore: undefined,
        contextAfter: item.description.substring(0, 80)
      };
    }

    // Check content
    const contentLower = item.content.toLowerCase();
    const matchIndex = contentLower.indexOf(queryLower);

    if (matchIndex !== -1) {
      const start = Math.max(0, matchIndex - contextLength);
      const end = Math.min(item.content.length, matchIndex + query.length + contextLength);
      
      const beforeText = item.content.substring(start, matchIndex);
      const matchedText = item.content.substring(matchIndex, matchIndex + query.length);
      const afterText = item.content.substring(matchIndex + query.length, end);

      return {
        matchedText: matchedText,
        contextBefore: start > 0 ? '...' + beforeText : beforeText,
        contextAfter: end < item.content.length ? afterText + '...' : afterText
      };
    }

    // Fallback to description
    return {
      matchedText: item.description.substring(0, 100),
      contextBefore: undefined,
      contextAfter: undefined
    };
  }

  /**
   * Extract highlighted terms from the content
   */
  private extractHighlights(item: SearchableContent, query: string): string[] {
    const highlights: string[] = [];
    const queryTerms = query.toLowerCase().split(/\s+/);
    
    queryTerms.forEach(term => {
      if (term.length < 2) return;
      
      const content = `${item.title} ${item.description} ${item.content}`.toLowerCase();
      const words = content.split(/\s+/);
      
      words.forEach(word => {
        if (word.includes(term) && !highlights.includes(word)) {
          highlights.push(word);
        }
      });
    });

    return highlights.slice(0, 5); // Limit to 5 highlights
  }

  /**
   * Get default icon based on content type
   */
  private getDefaultIcon(type: string): string {
    const iconMap: Record<string, string> = {
      'page': 'description',
      'section': 'segment',
      'paragraph': 'notes',
      'code': 'code',
      'list': 'list',
      'blog-post': 'article',
      'project': 'work_outline'
    };
    
    return iconMap[type] || 'description';
  }

  /**
   * Save index to browser storage
   */
  private saveIndexToStorage(): void {
    try {
      const data = {
        version: this.INDEX_VERSION,
        timestamp: Date.now(),
        index: this.searchIndex
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save search index:', error);
    }
  }

  /**
   * Load index from browser storage
   */
  private loadIndexFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        
        // Check version compatibility
        if (data.version === this.INDEX_VERSION) {
          this.searchIndex = data.index || [];
          this.buildFuseIndex();
        } else {
          // Version mismatch, clear old index
          this.clearStorage();
        }
      }
    } catch (error) {
      console.error('Failed to load search index:', error);
      this.clearStorage();
    }
  }

  /**
   * Clear storage
   */
  private clearStorage(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }
}
