import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { of } from 'rxjs';

import { ScrollRevealComponent } from './scroll-reveal.component';
import { AnimationService } from '../../core/services/animation.service';

describe('ScrollRevealComponent', () => {
  let component: ScrollRevealComponent;
  let fixture: ComponentFixture<ScrollRevealComponent>;

  const mockAnimation: Partial<AnimationService> = {
    observeElement: () => of(null) as any,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScrollRevealComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AnimationService, useValue: mockAnimation }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ScrollRevealComponent as any);
    component = fixture.componentInstance as unknown as ScrollRevealComponent;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
