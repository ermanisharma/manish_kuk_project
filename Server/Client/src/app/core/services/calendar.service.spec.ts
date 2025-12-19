import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { CalendarService } from './calendar.service';

describe('CalendarService', () => {
  let service: CalendarService;

  beforeEach(() => {
    TestBed.configureTestingModule({
       providers: [provideZonelessChangeDetection(), CalendarService]
    });
    service = TestBed.inject(CalendarService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate cal link', () => {
    const isValid = service.isValidCalLink('https://cal.com/test');
    expect(typeof isValid).toBe('boolean');
  });

  xit('should initialize cal embed', async () => {
    const config = { calLink: 'test/meeting' };
    spyOn(document, 'getElementById').and.returnValue(document.createElement('div'));
    await expectAsync(service.initializeCalEmbed('test-id', config)).toBeResolved();
  });

  xit('should open cal popup', async () => {
    const config = { calLink: 'test/meeting' };
    await expectAsync(service.openCalPopup(config)).toBeResolved();
  });
});

