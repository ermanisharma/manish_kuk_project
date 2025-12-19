import { Injectable, ElementRef, NgZone, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, fromEvent, BehaviorSubject } from 'rxjs';
import { throttleTime, map, distinctUntilChanged } from 'rxjs/operators';
import { animate as motionAnimate } from 'motion';

export interface ScrollAnimationConfig {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
  animationClass?: string;
  delay?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  private intersectionObserver?: IntersectionObserver;
  private scrollPosition$ = new BehaviorSubject<number>(0);

  constructor(private ngZone: NgZone, @Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      this.initScrollListener();
      try {
        // expose a global reference so standalone components can use it without DI
        // (useful for small host components that don't inject the service)
        // @ts-ignore
        if (typeof window !== 'undefined') (window as any).__appAnimationService = this;
      } catch (e) {
        // ignore
      }
    }
  }

  private initScrollListener(): void {
    this.ngZone.runOutsideAngular(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      fromEvent(window, 'scroll')
        .pipe(
          throttleTime(16), // ~60fps
          map(() => window.scrollY),
          distinctUntilChanged()
        )
        .subscribe(position => {
          this.scrollPosition$.next(position);
        });
    });
  }

  getScrollPosition$(): Observable<number> {
    return this.scrollPosition$.asObservable();
  }

  observeElement(
    element: ElementRef,
    config: ScrollAnimationConfig = {}
  ): Observable<boolean> {
    const {
      threshold = 0.1,
      rootMargin = '0px',
      triggerOnce = true
    } = config;

    return new Observable(observer => {
      if (!this.intersectionObserver) {
        this.intersectionObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              if (entry.target === element.nativeElement) {
                observer.next(entry.isIntersecting);
                
                if (triggerOnce && entry.isIntersecting) {
                  this.intersectionObserver?.unobserve(entry.target);
                }
              }
            });
          },
          { threshold, rootMargin }
        );
      }

      this.intersectionObserver.observe(element.nativeElement);

      return () => {
        if (this.intersectionObserver) {
          this.intersectionObserver.unobserve(element.nativeElement);
        }
      };
    });
  }

  animateOnScroll(
    element: ElementRef,
    config: ScrollAnimationConfig = {}
  ): Observable<boolean> {
    const {
      animationClass = 'animate-in',
      delay = 0
    } = config;

    return this.observeElement(element, config).pipe(
      map(isVisible => {
        if (isVisible) {
          setTimeout(() => {
            element.nativeElement.classList.add(animationClass);
          }, delay);
        }
        return isVisible;
      })
    );
  }

  // Parallax scrolling effect
  createParallaxEffect(
    element: ElementRef,
    speed: number = 0.5
  ): Observable<void> {
    return this.getScrollPosition$().pipe(
      map(scrollY => {
        const translateY = scrollY * speed;
        element.nativeElement.style.transform = `translateY(${translateY}px)`;
      })
    );
  }

  // Stagger animation for multiple elements
  staggerAnimation(
    elements: ElementRef[],
    baseDelay: number = 100
  ): void {
    elements.forEach((element, index) => {
      this.animateOnScroll(element, {
        delay: baseDelay * index,
        animationClass: 'stagger-animate'
      }).subscribe();
    });
  }

  // Motion.dev powered entry animation when element scrolls into view
  animateOnScrollWithMotion(
    element: ElementRef | HTMLElement,
    keyframes: any,
    options: any = {},
    delay: number = 0
  ): Observable<boolean> {
    const el = this.toHTMLElement(element);
    // Respect reduced motion preference
    if (isPlatformBrowser(this.platformId) && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('animate-in');
      return new Observable(observer => { observer.next(true); observer.complete(); });
    }
    return new Observable(observer => {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.target === el && entry.isIntersecting) {
            // Run motion animation outside Angular
            this.ngZone.runOutsideAngular(() => {
              setTimeout(() => {
                try {
                  // @ts-ignore motion types
                  motionAnimate(el, keyframes, options);
                } catch (e) {
                  // fallback: add a simple class
                  el.classList.add('animate-in');
                }
              }, delay);
            });
            observer.next(true);
            observer.complete();
            io.unobserve(el);
          }
        });
      }, { threshold: 0.08 });

      io.observe(el);

      return () => io.disconnect();
    });
  }

  // Stagger multiple HTMLElements using motion.animate when they enter
  staggerWithMotion(
    elements: (ElementRef | HTMLElement)[] | NodeListOf<HTMLElement>,
    keyframes: any,
    options: any = {},
    baseDelay: number = 80 // ms
  ): void {
    const list: HTMLElement[] = Array.from(elements as any).map((e: any) => this.toHTMLElement(e));
    list.forEach((el, index) => {
      // small delay between each
      this.animateOnScrollWithMotion(el, keyframes, options, baseDelay * index).subscribe();
    });
  }

  private toHTMLElement(element: ElementRef | HTMLElement): HTMLElement {
    // Accept either ElementRef or raw HTMLElement
    // @ts-ignore
    if (element && element.nativeElement) return element.nativeElement as HTMLElement;
    return element as HTMLElement;
  }
}