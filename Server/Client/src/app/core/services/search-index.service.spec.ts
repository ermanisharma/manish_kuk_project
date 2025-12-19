import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { SearchIndexService } from './search-index.service';

describe('SearchIndexService', () => {
  let service: SearchIndexService;

  beforeEach(() => {
    TestBed.configureTestingModule({
       providers: [provideZonelessChangeDetection(), SearchIndexService]
    });
    service = TestBed.inject(SearchIndexService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should search content', () => {
    const results = service.search('test');
    expect(Array.isArray(results)).toBeTruthy();
  });

  it('should get content by type', () => {
    const content = service.getContentByType('page');
    expect(Array.isArray(content)).toBeTruthy();
  });
});

