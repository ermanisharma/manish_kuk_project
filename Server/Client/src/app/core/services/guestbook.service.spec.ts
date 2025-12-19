import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { GuestbookService, GuestbookEntry, CreateGuestbookEntry } from './guestbook.service';

describe('GuestbookService', () => {
  let service: GuestbookService;
  let httpMock: HttpTestingController;

  const mockEntry: GuestbookEntry = {
    id: '1',
    name: 'Test User',
    message: 'Test message',
    approved: true,
    createdAt: new Date()
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideZonelessChangeDetection(),
        GuestbookService,
        { provide: PLATFORM_ID, useValue: 'server' }
      ]
    });
    service = TestBed.inject(GuestbookService);
    httpMock = TestBed.inject(HttpTestingController);
    
    // Handle constructor's loadEntries() call
    const req = httpMock.expectOne('/api/guestbook');
    req.flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  xit('should get entries', () => {
    service.getEntries().subscribe(entries => {
      expect(entries).toEqual([mockEntry]);
    });

    const req = httpMock.expectOne('/api/guestbook');
    expect(req.request.method).toBe('GET');
    req.flush([mockEntry]);
  });

  it('should add entry', () => {
    const newEntry: CreateGuestbookEntry = {
      name: 'New User',
      message: 'New message with enough characters'
    };

    service.addEntry(newEntry).subscribe(entry => {
      expect(entry).toEqual(mockEntry);
    });

    const req = httpMock.expectOne('/api/guestbook');
    expect(req.request.method).toBe('POST');
    req.flush(mockEntry);
  });

  it('should validate entry', () => {
    const validEntry: CreateGuestbookEntry = {
      name: 'Valid Name',
      message: 'This is a valid message with enough characters'
    };
    
    const errors = service.validateEntry(validEntry);
    expect(errors).toEqual([]);
  });

  it('should return validation errors for invalid entry', () => {
    const invalidEntry: CreateGuestbookEntry = {
      name: 'A',
      message: 'Short'
    };
    
    const errors = service.validateEntry(invalidEntry);
    expect(errors.length).toBeGreaterThan(0);
  });
});

