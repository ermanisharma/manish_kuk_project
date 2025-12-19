import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';
import { of } from 'rxjs';

import { Resume } from './resume';

describe('Resume', () => {
  let component: Resume;
  let fixture: ComponentFixture<Resume>;
  let mockAnimationService: jasmine.SpyObj<AnimationService>;

  beforeEach(async () => {
    mockAnimationService = jasmine.createSpyObj('AnimationService', ['animateOnScrollWithMotion']);
    mockAnimationService.animateOnScrollWithMotion.and.returnValue(of(true));

    await TestBed.configureTestingModule({
      imports: [Resume],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AnimationService, useValue: mockAnimationService },
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Resume);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set PDF source on init', () => {
    component.ngOnInit();
    expect(component.pdfSrc).toBe('/assets/Resume.pdf');
  });

  it('should handle PDF load complete', () => {
    component.onPdfLoadComplete();
    expect(component.loading).toBeFalsy();
    expect(component.error).toBeNull();
  });

  xit('should handle PDF load failure', async () => {
    component.onPdfLoadFailed('error');
    await fixture.whenStable();
    expect(component.loading).toBeFalsy();
    expect(component.error).toBeTruthy();
  });
});

