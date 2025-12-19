import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { AnimationService } from '../../core/services/animation.service';

import { Projects } from './projects';

describe('Projects', () => {
  let component: Projects;
  let fixture: ComponentFixture<Projects>;
  let mockAnimationService: jasmine.SpyObj<AnimationService>;

  beforeEach(async () => {
    mockAnimationService = jasmine.createSpyObj('AnimationService', ['staggerWithMotion']);

    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [
        provideZonelessChangeDetection(),
        provideNoopAnimations(),
        { provide: AnimationService, useValue: mockAnimationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have highlight projects', () => {
    expect(component.highlightProjects.length).toBeGreaterThan(0);
  });

  it('should filter projects by year', () => {
    component.selectProjectYear(2023);
    const filtered = component.filteredHighlightProjects;
    expect(filtered.every(p => p.year === 2023)).toBeTruthy();
  });

  it('should toggle company expansion', () => {
    const company = 'DXC Technology';
    expect(component.isExpanded(company)).toBeFalsy();
    component.toggleCompany(company);
    expect(component.isExpanded(company)).toBeTruthy();
  });
});

