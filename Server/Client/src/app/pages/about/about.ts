import { Component, AfterViewInit } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.html',
  styleUrls: ['./about.scss'],
})
export class About {
  userProfile = {
    name: 'Manish Sharma',
    role: 'Senior Analyst II, Software Engineering',
    organization: 'DXC Technology',
    location: 'Noida, Uttar Pradesh, India',
    specialties: ['Angular', '.NET Core', 'System Design'],
    experienceYears: 8,
  };
  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    // Stagger reveal of the about page cards
    setTimeout(() => {
      const cards = Array.from(
        document.querySelectorAll('.about-wrapper .glass-card'),
      ) as HTMLElement[];
      if (cards.length) {
        this.animationService.staggerWithMotion(
          cards,
          { opacity: [0, 1], y: [14, 0] },
          { duration: 0.52, easing: 'ease-out' },
          80,
        );
      }

      const smalls = Array.from(
        document.querySelectorAll('.about-wrapper .glass-card-small'),
      ) as HTMLElement[];
      if (smalls.length) {
        this.animationService.staggerWithMotion(
          smalls,
          { opacity: [0, 1], y: [10, 0] },
          { duration: 0.42 },
          60,
        );
      }
    }, 30);
  }
}
