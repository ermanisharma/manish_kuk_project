# Global Search System Documentation

## Overview

This portfolio implements a comprehensive, micro-level global search system that indexes all website content and provides intelligent fuzzy search capabilities with context-aware results.

## Architecture

### Core Components

1. **SearchIndexService** (`search-index.service.ts`)
   - Manages the search index using Fuse.js for fuzzy matching
   - Stores and retrieves searchable content
   - Persists index to localStorage for performance
   - Provides relevance scoring and context extraction

2. **ContentIndexerService** (`content-indexer.service.ts`)
   - Scans and indexes all website content
   - Organizes content by pages, sections, paragraphs, etc.
   - Automatically re-indexes stale content (>7 days)
   - Supports manual re-indexing per page

3. **SearchComponent** (`search.component.ts`)
   - User-facing search dialog with keyboard navigation
   - Real-time search results with context highlighting
   - Displays matched content with source information

## Content Structure

### SearchableContent Interface

```typescript
{
  id: string;              // Unique identifier
  title: string;           // Display title
  description: string;     // Short description
  content: string;         // Full searchable text
  route: string;           // Navigation route
  type: 'page' | 'section' | 'paragraph' | 'code' | 'list' | 'blog-post' | 'project';
  icon?: string;           // Material icon name
  pageName: string;        // Parent page name
  sectionName?: string;    // Section within page
  tags?: string[];         // Additional keywords
  timestamp?: number;      // Index time
  wordCount?: number;      // Content length
}
```

## Search Features

### 1. Fuzzy Matching
- Typo-tolerant search (threshold: 0.4)
- Finds "angualr" → Angular
- Finds "typ" → TypeScript

### 2. Weighted Scoring
- Title: 3x weight (most important)
- Description: 2x weight
- Content: 1.5x weight
- Section Name: 1.2x weight
- Tags: 1x weight

### 3. Context Extraction
- Shows text before/after match
- Highlights matched terms
- Displays source page and section

### 4. Content Types
- **page**: Main navigation pages
- **section**: Page sections (hero, about, etc.)
- **paragraph**: Individual paragraphs
- **code**: Code snippets
- **list**: Lists and bullet points
- **blog-post**: Blog articles
- **project**: Project descriptions

## Usage

### Searching Content

```typescript
// In any component
constructor(private searchIndex: SearchIndexService) {}

searchContent(query: string) {
  const results = this.searchIndex.search(query, {
    maxResults: 10,      // Limit results
    threshold: 0.4,      // Fuzzy match sensitivity
    searchTypes: ['blog-post', 'project']  // Filter by type
  });
}
```

### Adding Content

```typescript
// Add single content item
this.searchIndex.addContent({
  id: 'custom-content-1',
  title: 'My New Feature',
  description: 'Description of the feature',
  content: 'Full searchable text with keywords...',
  route: '/features',
  type: 'section',
  pageName: 'Features',
  sectionName: 'New Features',
  tags: ['feature', 'new', 'update']
});

// Add multiple items
this.searchIndex.addMultipleContent([item1, item2, item3]);
```

### Re-indexing Content

```typescript
// Re-index specific page
this.contentIndexer.reindexPage('Home');

// Re-index all content
await this.contentIndexer.indexAllContent();
```

### Index Statistics

```typescript
const stats = this.searchIndex.getIndexStats();
console.log(`
  Total Items: ${stats.totalItems}
  Total Words: ${stats.totalWords}
  By Type: ${JSON.stringify(stats.byType)}
  By Page: ${JSON.stringify(stats.byPage)}
  Last Updated: ${new Date(stats.lastUpdated)}
`);
```

## Storage

### LocalStorage Persistence

The search index is automatically saved to `localStorage` under the key `portfolio_search_index`:

```json
{
  "version": 1,
  "timestamp": 1700000000000,
  "index": [
    {
      "id": "home-hero",
      "title": "Full-Stack Developer",
      "content": "...",
      ...
    }
  ]
}
```

### Version Control

Index version is tracked to handle breaking changes. Old indexes are automatically cleared when version mismatches occur.

## Performance

### Initialization
- Index loads from localStorage on app start
- Re-indexing only occurs if:
  - No index exists
  - Index is older than 7 days
  - Manual re-index triggered

### Search Performance
- Fuse.js provides O(n) search complexity
- Results limited to top 10 by default
- Context extraction is lazy (only for displayed results)

### Storage Size
- ~50KB for typical portfolio content
- Automatically compresses with localStorage
- Can store ~5-10MB before limits

## Keyboard Shortcuts

- `Ctrl/Cmd + K` - Open search
- `↑` / `↓` - Navigate results
- `Enter` - Select result
- `Esc` - Close search

## Extending the System

### Adding New Content Types

1. Update `SearchableContent` type in `search-index.service.ts`:
```typescript
type: 'page' | 'section' | 'your-new-type';
```

2. Add indexing logic in `content-indexer.service.ts`:
```typescript
private indexYourNewContent(): SearchableContent[] {
  return [
    {
      id: 'unique-id',
      type: 'your-new-type',
      // ... other properties
    }
  ];
}
```

3. Call in `indexAllContent()`:
```typescript
allContent.push(...this.indexYourNewContent());
```

### Custom Search Filters

```typescript
// Search only blog posts from last month
const results = this.searchIndex.search(query, {
  maxResults: 20,
  searchTypes: ['blog-post']
}).filter(result => {
  const timestamp = result.timestamp || 0;
  const oneMonthAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  return timestamp > oneMonthAgo;
});
```

### Dynamic Content

For dynamic content (blog posts from API, etc.):

```typescript
// Subscribe to content changes
this.blogService.posts$.subscribe(posts => {
  const blogContent = posts.map(post => ({
    id: `blog-${post.id}`,
    title: post.title,
    description: post.excerpt,
    content: post.fullContent,
    route: `/blog/${post.slug}`,
    type: 'blog-post' as const,
    pageName: 'Blog',
    tags: post.tags,
    timestamp: new Date(post.publishedAt).getTime()
  }));
  
  this.searchIndex.addMultipleContent(blogContent);
});
```

## Best Practices

1. **Content Quality**: Write clear, descriptive titles and descriptions
2. **Keywords**: Add relevant tags for better discoverability
3. **Updates**: Re-index when adding new pages/content
4. **Testing**: Test search with common queries and typos
5. **Performance**: Limit content size (aim for 200-500 words per item)

## Troubleshooting

### Search Not Working
```typescript
// Check if index is initialized
const stats = this.searchIndex.getIndexStats();
if (stats.totalItems === 0) {
  await this.contentIndexer.indexAllContent();
}
```

### Results Not Relevant
```typescript
// Adjust fuzzy threshold (lower = stricter)
const results = this.searchIndex.search(query, {
  threshold: 0.3  // More exact matches
});
```

### Storage Full
```typescript
// Clear old index
this.searchIndex.clearIndex();

// Re-index with fresh data
await this.contentIndexer.indexAllContent();
```

## Future Enhancements

- [ ] Search history tracking
- [ ] Popular searches analytics
- [ ] Search suggestions/autocomplete
- [ ] Search result highlighting in content
- [ ] Export/import index for offline use
- [ ] Backend API integration for server-side search
- [ ] Full-text indexing with Lunr.js or MiniSearch
- [ ] IndexedDB for larger indexes
- [ ] Search filters UI (by type, date, page)
- [ ] Advanced operators (AND, OR, NOT, quotes)

## API Reference

### SearchIndexService Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `initializeIndex` | `content: SearchableContent[]` | `void` | Initialize with content array |
| `addContent` | `content: SearchableContent` | `void` | Add single item |
| `addMultipleContent` | `contents: SearchableContent[]` | `void` | Add multiple items |
| `removeContent` | `contentId: string` | `void` | Remove by ID |
| `search` | `query: string, options?` | `SearchResultItem[]` | Search index |
| `getAllContent` | - | `SearchableContent[]` | Get all indexed content |
| `getContentByType` | `type: string` | `SearchableContent[]` | Filter by type |
| `getContentByPage` | `pageName: string` | `SearchableContent[]` | Filter by page |
| `clearIndex` | - | `void` | Clear entire index |
| `getIndexStats` | - | `IndexStats` | Get statistics |

### ContentIndexerService Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `indexAllContent` | - | `Promise<void>` | Index all pages |
| `reindexPage` | `pageName: string` | `void` | Re-index specific page |
| `needsReindexing` | - | `boolean` | Check if update needed |

## License

This search system is part of the portfolio and is available for educational purposes.

---

**Last Updated**: November 16, 2025
**Version**: 1.0.0
