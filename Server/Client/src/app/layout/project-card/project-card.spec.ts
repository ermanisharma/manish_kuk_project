import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';
import { of } from 'rxjs';

import { ProjectCard } from './project-card';

describe('ProjectCard', () => {
  let component: ProjectCard;
  let fixture: ComponentFixture<ProjectCard>;
  let mockAnimationService: jasmine.SpyObj<AnimationService>;

  const mockProject = {
    title: 'Test Project',
    description: 'Test Description',
    repoLink: 'https://github.com/test',
    year: 2023,
    roles: ['Developer', 'Designer'],
    technologies: ['Angular', 'TypeScript', 'CSS', 'HTML', 'JavaScript', 'Node.js', 'Express']
  };

  beforeEach(async () => {
    mockAnimationService = jasmine.createSpyObj('AnimationService', ['animateOnScrollWithMotion']);
    mockAnimationService.animateOnScrollWithMotion.and.returnValue(of(true));

    await TestBed.configureTestingModule({
      imports: [ProjectCard],
      providers: [
        provideZonelessChangeDetection(),
        { provide: AnimationService, useValue: mockAnimationService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectCard);
    component = fixture.componentInstance;
    component.project = mockProject;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle expand state', () => {
    expect(component.expanded).toBeFalsy();
    component.toggleExpand();
    expect(component.expanded).toBeTruthy();
  });

  it('should show limited technologies when not expanded', () => {
    component.expanded = false;
    const visible = component.visibleTechnologies();
    expect(visible.length).toBe(6);
  });

  it('should show all technologies when expanded', () => {
    component.expanded = true;
    const visible = component.visibleTechnologies();
    expect(visible.length).toBe(mockProject.technologies.length);
  });

  it('should show toggle when there are more than 6 technologies', () => {
    expect(component.showToggle()).toBeTruthy();
  });
});

