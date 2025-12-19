import { Component, ElementRef, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { AnimationService } from '../../core/services/animation.service';

@Component({
  selector: 'app-scroll-reveal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="scroll-reveal-container"
      [class]="animationClass"
      [style.animation-delay]="delay + 'ms'"
    >
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      .scroll-reveal-container {
        opacity: 1;
        transform: none;
        transition:
          opacity 0.6s ease,
          transform 0.6s ease;
      }

      .scroll-reveal-container.animate-in {
        opacity: 1;
        transform: translateY(0);
      }

      .scroll-reveal-container.fade-in-up {
        opacity: 1;
        transform: translateY(0);
      }

      .scroll-reveal-container.fade-in-left {
        transform: translateX(0);
        opacity: 1;
      }

      .scroll-reveal-container.fade-in-right {
        transform: translateX(0);
        opacity: 1;
      }

      .scroll-reveal-container.zoom-in {
        transform: scale(1);
        opacity: 1;
      }
    `,
  ],
})
export class ScrollRevealComponent implements OnInit, OnDestroy {
  @Input() animationClass = 'animate-in';
  @Input() threshold = 0.1;
  @Input() delay = 0;
  @Input() triggerOnce = true;

  private destroy$ = new Subject<void>();

  constructor(
    private elementRef: ElementRef,
    private animationService: AnimationService,
  ) {}

  ngOnInit(): void {
    this.animationService
      .observeElement(this.elementRef, {
        threshold: this.threshold,
        triggerOnce: this.triggerOnce,
        animationClass: this.animationClass,
        delay: this.delay,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}