import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ContentIndexerService } from './content-indexer.service';

describe('ContentIndexerService', () => {
  let service: ContentIndexerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
       providers: [provideZonelessChangeDetection(), ContentIndexerService]
    });
    service = TestBed.inject(ContentIndexerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should check if reindexing is needed', () => {
    const needsReindexing = service.needsReindexing();
    expect(typeof needsReindexing).toBe('boolean');
  });

  it('should index all content', async () => {
    await expectAsync(service.indexAllContent()).toBeResolved();
  });
});

