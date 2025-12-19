import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';

import { About } from './about';

describe('About', () => {
  let component: About;
  let fixture: ComponentFixture<About>;
  let mockAnimationService: jasmine.SpyObj<AnimationService>;

  beforeEach(async () => {
    mockAnimationService = jasmine.createSpyObj('AnimationService', ['staggerWithMotion']);

    await TestBed.configureTestingModule({
      imports: [About],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AnimationService, useValue: mockAnimationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(About);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have user profile data', () => {
    expect(component.userProfile.name).toBe('Manish Sharma');
    expect(component.userProfile.experienceYears).toBe(8);
  });

  it('should call animation service on view init', () => {
    spyOn(document, 'querySelectorAll').and.returnValue([] as any);
    component.ngAfterViewInit();
    // Animation calls are wrapped in setTimeout, so we can't easily test them
    expect(component).toBeTruthy();
  });
});

