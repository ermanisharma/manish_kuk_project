import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { of, BehaviorSubject } from 'rxjs';

import { GuestbookComponent } from './guestbook.component';
import { GuestbookService, GuestbookEntry, CreateGuestbookEntry } from '../../core/services/guestbook.service';
import { SEOService } from '../../core/services/seo.service';
import { AnimationService } from '../../core/services/animation.service';

describe('GuestbookComponent', () => {
  let component: GuestbookComponent;
  let fixture: ComponentFixture<GuestbookComponent>;

  const mockEntry: GuestbookEntry = {
    id: '1',
    name: 'Test User',
    message: 'Test message',
    approved: true,
    createdAt: new Date()
  };

  const entries$ = new BehaviorSubject<GuestbookEntry[]>([]);
  const mockGuestbookService: Partial<GuestbookService> = {
    getEntries: () => of([]),
    entries$: entries$ as any,
    addEntry: (entryData: CreateGuestbookEntry) => of(mockEntry),
    validateEntry: () => [],
    disconnect: () => {}
  };

  const mockSEO: Partial<SEOService> = { updateSEO: () => {} };
  const mockAnimation: Partial<AnimationService> = { animateOnScroll: () => of(null) as any };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuestbookComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: GuestbookService, useValue: mockGuestbookService },
        { provide: SEOService, useValue: mockSEO },
        { provide: AnimationService, useValue: mockAnimation }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(GuestbookComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with no entries and loading false after load', () => {
    expect(component.entries).toEqual([]);
    expect(component.loading).toBeFalse();
  });
});

