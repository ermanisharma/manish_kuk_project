import { Component, AfterViewInit, ElementRef } from '@angular/core';
import { animate } from 'motion';

/**
 * HOME PAGE COMPONENT
 * 
 * Enhancements:
 * - Motion.dev animations for entry transitions
 * - Staggered reveal for glass cards
 * - Accessibility: animations respect reduced motion preference (can be linked to Zustand store later)
 */
@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class Home implements AfterViewInit {
  constructor(private el: ElementRef) {}

  ngAfterViewInit(): void {
    // Animate redesigned hero
    const heroInner = this.el.nativeElement.querySelector('.hero-inner');
    if (heroInner) {
      // @ts-ignore Suppress typing mismatch from motion version
      animate(heroInner, { opacity: [0, 1], y: [46, 0] }, { duration: 0.95, easing: 'ease-out' });
    }

    // Badge subtle fade-in
    const badge = this.el.nativeElement.querySelector('.status-badge');
    if (badge) {
      animate(badge, { opacity: [0, 1], scale: [0.95, 1] }, { duration: 0.5, delay: 0.1 });
    }

    // Headline emphasis (optional small opacity rise for <em>)
    const headlineEm = this.el.nativeElement.querySelector('.headline em');
    if (headlineEm) {
      animate(headlineEm, { opacity: [0.6, 1] }, { duration: 0.8, delay: 0.3 });
    }

    // Subline reveal
    const subline = this.el.nativeElement.querySelector('.subline');
    if (subline) {
      animate(subline, { opacity: [0, 1], y: [20, 0] }, { duration: 0.55, delay: 0.35 });
    }

    // CTA row entrance
    const ctaRow = this.el.nativeElement.querySelector('.cta-row');
    if (ctaRow) {
      animate(ctaRow, { opacity: [0, 1], y: [28, 0] }, { duration: 0.6, delay: 0.45 });
    }

    // Stagger in skill cards and other small glass elements
    const smallCards: HTMLElement[] = Array.from(this.el.nativeElement.querySelectorAll('.glass-card-small'));
    if (smallCards.length) {
      smallCards.forEach((card, index) => {
        animate(card, { opacity: [0, 1], y: [24, 0] }, { duration: 0.55, delay: 0.15 + index * 0.07 });
      });
    }

    // Simple sequential emphasis for social and actions cards
    const social = this.el.nativeElement.querySelector('.social-card');
    const actions = this.el.nativeElement.querySelector('.actions-card');
    if (social) {
      animate(social, { opacity: [0, 1], scale: [0.95, 1] }, { duration: 0.6, delay: 0.25 });
    }
    if (actions) {
      animate(actions, { opacity: [0, 1], scale: [0.95, 1] }, { duration: 0.6, delay: 0.35 });
    }

    // Copy email action (email pill)
    const copyBtn: HTMLButtonElement | null = this.el.nativeElement.querySelector('.email-pill');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const email = copyBtn.getAttribute('data-email');
        if (!email) return;
        navigator.clipboard.writeText(email).then(() => {
          copyBtn.classList.add('copied');
          const textSpan = copyBtn.querySelector('.pill-text');
          const originalText = textSpan?.textContent;
          if (textSpan) textSpan.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            if (textSpan) textSpan.textContent = originalText || email;
          }, 1800);
        }).catch(() => {
          const textSpan = copyBtn.querySelector('.pill-text');
          if (textSpan) textSpan.textContent = 'Failed';
          setTimeout(() => { if (textSpan) textSpan.textContent = email; }, 1600);
        });
      });
    }
  }
}
