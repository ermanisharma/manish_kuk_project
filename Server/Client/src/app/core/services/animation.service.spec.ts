import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { AnimationService } from './animation.service';

describe('AnimationService', () => {
  let service: AnimationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
       providers: [provideZonelessChangeDetection(), AnimationService]
    });
    service = TestBed.inject(AnimationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return observable for animateOnScroll', () => {
    const mockElementRef = { nativeElement: document.createElement('div') };
    const result = service.animateOnScroll(mockElementRef);
    expect(result).toBeDefined();
  });
});

