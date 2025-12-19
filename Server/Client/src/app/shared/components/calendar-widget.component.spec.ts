import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { CalendarWidgetComponent } from './calendar-widget.component';
import { CalendarService } from '../../core/services/calendar.service';

describe('CalendarWidgetComponent', () => {
  let component: CalendarWidgetComponent;
  let fixture: ComponentFixture<CalendarWidgetComponent>;

  const mockCalendarService: Partial<CalendarService> = {
    isValidCalLink: (link: string) => true,
    initializeCalEmbed: async () => Promise.resolve(),
    openCalPopup: async () => Promise.resolve()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarWidgetComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: CalendarService, useValue: mockCalendarService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarWidgetComponent as any);
    component = fixture.componentInstance as unknown as CalendarWidgetComponent;
  });

  it('should set error when calLink is not provided', async () => {
    await fixture.whenStable();
    expect(component.error).toBeTruthy();
    expect(component.loading).toBeFalse();
  });

  it('should initialize successfully when calLink is valid', async () => {
    component.calLink = 'https://cal.example.com/abc';
    await fixture.whenStable();
    // after ngOnInit and async initialize, loading should end
    expect(component.error).toBeNull();
  });
});
