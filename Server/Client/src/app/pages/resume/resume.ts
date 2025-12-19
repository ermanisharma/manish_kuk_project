import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [CommonModule, NgxExtendedPdfViewerModule],
  templateUrl: './resume.html',
  styleUrls: ['./resume.scss'],
})
export class Resume implements OnInit, OnDestroy {
  // Path to your PDF file
  pdfSrc = '';
  loading = true;
  error: string | null = null;

  // PDF viewer configuration
  showToolbar = true;
  showSidebarButton = true;
  showFindButton = true;
  showPagingButtons = true;
  showZoomButtons = false;
  showPresentationModeButton = false;
  showOpenFileButton = false;
  showPrintButton = true;
  showDownloadButton = true;
  showSecondaryToolbarButton = false;
  showRotateButton = false;
  showHandToolButton = false;
  showSpreadButton = false;
  showPropertiesButton = false;
  showCommentEditor = false;
  showDrawEditor = false;
  showHighlightEditor = false;
  showTextEditor = false;
  showStampEditor = false;
  showBookModeButton = true;

  // Display settings
  zoom = 'page-width'; // 'auto' | 'page-actual' | 'page-fit' | 'page-width' | number
  height = '100vh';

  private resizeListener?: () => void;
  private mobileQuery = '(max-width: 768px)';
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private attemptedFallback = false;

  constructor(
    private host: ElementRef,
    private animationService: AnimationService,
  ) {}

  ngAfterViewInit(): void {
    // Animate resume container and viewer once ready
    setTimeout(() => {
      try {
        const container = this.host?.nativeElement as HTMLElement;
        if (container) {
          this.animationService
            .animateOnScrollWithMotion(
              container,
              { opacity: [0, 1], y: [10, 0] },
              { duration: 0.5, easing: 'ease-out' },
              0,
            )
            .subscribe();
        }
      } catch (e) {
        // noop
      }
    }, 30);
  }

  ngOnInit() {
    // Set PDF source (safe for both server & browser)
    this.pdfSrc = '/assets/Resume.pdf';

    if (this.isBrowser) {
      // Only access window APIs in the browser
      const mql = window.matchMedia(this.mobileQuery);
      this.configureViewer(mql.matches);
      const handler = (e: MediaQueryListEvent) =>
        this.configureViewer(e.matches);
      mql.addEventListener('change', handler);
      // Store cleanup callback
      this.resizeListener = () => mql.removeEventListener('change', handler);
    } else {
      // Server-side: apply a default configuration
      this.configureViewer(false);
    }

    this.loading = false;
  }

  ngOnDestroy() {
    if (this.resizeListener) this.resizeListener();
  }

  /** Apply desktop/mobile specific configuration */
  private configureViewer(isMobile: boolean) {
    if (isMobile) {
      // Mobile: minimal toolbar, reclaim vertical space
      this.height = 'calc(100vh - 140px)';
      this.zoom = 'page-width';
      this.showSidebarButton = false;
      this.showFindButton = false;
      this.showPagingButtons = false;
      this.showZoomButtons = false;
    } else {
      // Desktop: allow navigation & zoom controls
      this.height = '100vh';
      this.zoom = 'page-width';
      this.showSidebarButton = false; // keep hidden unless needed
      this.showFindButton = true;
      this.showPagingButtons = true;
      this.showZoomButtons = true;
    }
    // Always keep only essential actions
    this.showPrintButton = true;
    this.showDownloadButton = true;
    // Ensure annotation editors are off
    this.showCommentEditor = false;
    this.showDrawEditor = false;
    this.showHighlightEditor = false;
    this.showTextEditor = false;
    this.showStampEditor = false;
  }

  onPdfLoadComplete() {
    this.loading = false;
    this.error = null;
  }

  onPdfLoadFailed(error: unknown) {
    console.error('PDF loading error:', error);
    // Try a fallback relative path once if absolute path failed (useful when deployed under sub-folder)
    if (!this.attemptedFallback && this.isBrowser) {
      this.attemptedFallback = true;
      this.loading = true;
      this.error = null;
      this.pdfSrc = 'assets/Resume.pdf';
      // Let the viewer re-render with the new src on next change detection cycle
      setTimeout(() => (this.loading = false));
      return;
    }
    this.loading = false;
    this.error = 'Failed to load resume. Please try again later.';
  }
}
