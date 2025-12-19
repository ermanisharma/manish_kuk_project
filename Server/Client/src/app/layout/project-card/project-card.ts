import { Component, Input, AfterViewInit, ElementRef } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Define a simple interface for clarity
interface Project {
  title: string;
  description: string;
  repoLink: string;
  liveLink?: string;
  year: number;
  roles: string[];
  technologies: string[];
}

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './project-card.html',
  styleUrls: ['./project-card.scss'],
  
})
export class ProjectCard implements AfterViewInit {
  @Input() project!: Project;
  expanded = false;
  constructor(private host: ElementRef, private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    const el = this.host.nativeElement as HTMLElement;
    try {
      if (this.animationService && this.animationService.animateOnScrollWithMotion) {
        this.animationService.animateOnScrollWithMotion(el, { opacity: [0, 1], y: [10, 0], scale: [0.98, 1] }, { duration: 0.36, easing: 'cubic-bezier(.33,.7,.3,1)' }, 0).subscribe();
      } else {
        // Fallback: add animate-in class immediately (the global CSS will transition it in)
        setTimeout(() => el.classList.add('animate-in', 'animate-in-active'), 20);
      }
    } catch (e) {
      // swallow errors to avoid breaking host apps
    }
  }
  toggleExpand(): void {
    this.expanded = !this.expanded;
  }

  visibleRoles(): string[] {
    if (!this.project?.roles) return [];
    return this.expanded ? this.project.roles : this.project.roles.slice(0, 1);
  }

  visibleTechnologies(): string[] {
    if (!this.project?.technologies) return [];
    return this.expanded ? this.project.technologies : this.project.technologies.slice(0, 6);
  }

  showToggle(): boolean {
    const techLen = this.project?.technologies?.length || 0;
    const roleLen = this.project?.roles?.length || 0;
    return techLen > 6 || roleLen > 1;
  }

  getBadgeClass(label: string, isRole = false): string {
    if (isRole) return 'badge-role';
    const l = label.toLowerCase();
    if (l.includes('angular') || l.includes('ngrx') || l.includes('xaml')) return 'badge-fw';
    if (l.includes('.net') || l.includes('c#') || l.includes('rest api')) return 'badge-backend';
    if (l.includes('sql') || l.includes('mysql') || l.includes('elasticsearch')) return 'badge-db';
    if (l.includes('docker')) return 'badge-tool';
    if (l.includes('aws') || l.includes('s3') || l.includes('iis')) return 'badge-cloud';
    if (l.includes('kendo') || l.includes('telerik') || l.includes('ssrs') || l.includes('report')) return 'badge-ui';
    if (l.includes('logixml') || l.includes('solar')) return 'badge-data';
    if (l.includes('javascript') || l.includes('html') || l.includes('css')) return 'badge-lang';
    return 'badge-generic';
  }
}
