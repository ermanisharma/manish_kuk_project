import { Component, ElementRef, ViewChild, AfterViewInit, inject, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SearchIndexService, SearchResultItem } from '../services/search-index.service';
import { ContentIndexerService } from '../services/content-indexer.service';

interface NavigationItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  keywords?: string[];
}

interface SearchResult {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  type: 'page' | 'content';
  content?: string;
  score?: number;
  matchedText?: string;
  pageName?: string;
  sectionName?: string;
}

@Component({
  selector: 'app-search',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    FormsModule
  ],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements AfterViewInit, OnInit {
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  
  private dialogRef = inject(MatDialogRef<SearchComponent>);
  private router = inject(Router);
  private searchIndexService = inject(SearchIndexService);
  private contentIndexer = inject(ContentIndexerService);
  
  searchQuery = '';
  searchResults: SearchResult[] = [];
  currentRoute = '';
  selectedIndex = -1;
  isIndexing = false;
  
  // Get navigation items from the search index
  get navigationItems(): NavigationItem[] {
    const pageContent = this.searchIndexService.getContentByType('page');
    return pageContent.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      icon: item.icon || 'description',
      route: item.route,
      keywords: item.tags || []
    }));
  }

  ngOnInit() {
    // Get current route
    this.currentRoute = this.router.url;
    
    // Listen to route changes
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.url;
    });

    // Initialize search index if needed
    this.initializeSearchIndex();
  }

  /**
   * Initialize or refresh the search index
   */
  private async initializeSearchIndex(): Promise<void> {
    // Check if we need to re-index content
    if (this.contentIndexer.needsReindexing()) {
      this.isIndexing = true;
      console.log('Initializing search index...');
      
      try {
        await this.contentIndexer.indexAllContent();
        console.log('Search index ready');
      } catch (error) {
        console.error('Failed to initialize search index:', error);
      } finally {
        this.isIndexing = false;
      }
    }
  }

  ngAfterViewInit() {
    // Auto-focus the search input when dialog opens
    setTimeout(() => {
      this.searchInput?.nativeElement.focus();
    }, 100);
  }

  isCurrentRoute(route: string): boolean {
    if (route === '/') {
      return this.currentRoute === '/';
    }
    return this.currentRoute.startsWith(route);
  }

  onSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    const query = target.value.trim();
    
    if (query) {
      // Use the search index service for intelligent search
      const results = this.searchIndexService.search(query, {
        maxResults: 10,
        threshold: 0.4
      });

      // Convert SearchResultItem to component's SearchResult format
      this.searchResults = results.map(result => this.convertToSearchResult(result));
      this.selectedIndex = this.searchResults.length > 0 ? 0 : -1;
    } else {
      this.searchResults = [];
      this.selectedIndex = -1;
    }
  }

  /**
   * Convert SearchResultItem to component's SearchResult format
   */
  private convertToSearchResult(item: SearchResultItem): SearchResult {
    // Create a comprehensive description with context
    let description = item.description;
    
    // If we have matched text with context, use it
    if (item.matchedText) {
      const contextParts: string[] = [];
      
      if (item.contextBefore) {
        contextParts.push(item.contextBefore);
      }
      
      contextParts.push(`**${item.matchedText}**`);
      
      if (item.contextAfter) {
        contextParts.push(item.contextAfter);
      }
      
      description = contextParts.join('');
    }
    
    // Add section info if available
    if (item.sectionName && item.type !== 'page') {
      description = `${description}`;
    }

    return {
      id: item.id,
      title: item.title,
      description: description,
      icon: item.icon,
      route: item.route,
      type: item.type === 'page' ? 'page' : 'content',
      content: item.content,
      score: item.score,
      matchedText: item.matchedText,
      pageName: item.pageName,
      sectionName: item.sectionName
    };
  }

  navigateTo(item: NavigationItem) {
    // Don't navigate if already on the same route
    if (!this.isCurrentRoute(item.route)) {
      this.router.navigate([item.route]);
    }
    this.closeDialog();
  }

  navigateToResult(result: SearchResult) {
    if (!this.isCurrentRoute(result.route)) {
      this.router.navigate([result.route]);
    }
    this.closeDialog();
  }

  openSocialLink(platform: string) {
    const socialLinks: Record<string, string> = {
      'github': 'https://github.com/ermanisharma',
      'linkedin': 'https://linkedin.com/in/ermanisharma'
    };
    
    if (socialLinks[platform]) {
      window.open(socialLinks[platform], '_blank');
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.closeDialog();
      return;
    }

    // Handle keyboard navigation
    if (this.searchResults.length > 0) {
      // Search results navigation
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.searchResults.length - 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, 0);
      } else if (event.key === 'Enter' && this.selectedIndex >= 0) {
        event.preventDefault();
        const selectedResult = this.searchResults[this.selectedIndex];
        this.navigateToResult(selectedResult);
      }
    } else {
      // Navigation items keyboard navigation
      const navItems = this.navigationItems;
      
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        // Initialize selectedIndex if not set
        if (this.selectedIndex === -1) {
          const currentIndex = navItems.findIndex(item => this.isCurrentRoute(item.route));
          this.selectedIndex = currentIndex >= 0 ? currentIndex : 0;
        }
        // Move down
        this.selectedIndex = (this.selectedIndex + 1) % navItems.length;
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        // Initialize selectedIndex if not set
        if (this.selectedIndex === -1) {
          const currentIndex = navItems.findIndex(item => this.isCurrentRoute(item.route));
          this.selectedIndex = currentIndex >= 0 ? currentIndex : 0;
        }
        // Move up
        this.selectedIndex = this.selectedIndex <= 0 ? navItems.length - 1 : this.selectedIndex - 1;
      } else if (event.key === 'Enter' && this.selectedIndex >= 0) {
        event.preventDefault();
        this.navigateTo(navItems[this.selectedIndex]);
      }
    }
  }

  isSelected(index: number): boolean {
    return this.selectedIndex === index;
  }
}
