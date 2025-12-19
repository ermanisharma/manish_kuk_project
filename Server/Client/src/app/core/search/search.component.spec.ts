import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { SearchIndexService } from '../services/search-index.service';
import { ContentIndexerService } from '../services/content-indexer.service';
import { SearchComponent } from './search.component';
import { provideZonelessChangeDetection } from '@angular/core';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<SearchComponent>>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockSearchService: jasmine.SpyObj<SearchIndexService>;
  let mockContentIndexer: jasmine.SpyObj<ContentIndexerService>;

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate'], { 
      url: '/',
      events: of()
    });
    mockSearchService = jasmine.createSpyObj('SearchIndexService', ['search', 'getContentByType']);
    mockContentIndexer = jasmine.createSpyObj('ContentIndexerService', ['needsReindexing', 'indexAllContent']);
    
    mockSearchService.getContentByType.and.returnValue([]);
    mockSearchService.search.and.returnValue([]);
    mockContentIndexer.needsReindexing.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [SearchComponent, NoopAnimationsModule],
      providers: [
        provideZonelessChangeDetection(),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: Router, useValue: mockRouter },
        { provide: SearchIndexService, useValue: mockSearchService },
        { provide: ContentIndexerService, useValue: mockContentIndexer }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close dialog', () => {
    component.closeDialog();
    expect(mockDialogRef.close).toHaveBeenCalled();
  });

  it('should handle search', () => {
    const event = { target: { value: 'test query' } } as Event & { target: HTMLInputElement };
    component.onSearch(event);
    expect(mockSearchService.search).toHaveBeenCalledWith('test query', jasmine.any(Object));
  });

  it('should handle escape key', () => {
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onKeydown(event);
    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});

