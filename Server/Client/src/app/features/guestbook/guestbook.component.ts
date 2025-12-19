import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { GuestbookService, GuestbookEntry, CreateGuestbookEntry } from '../../core/services/guestbook.service';
import { SEOService } from '../../core/services/seo.service';
import { AnimationService } from '../../core/services/animation.service';

@Component({
  selector: 'app-guestbook',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="guestbook-container">
      <header class="guestbook-header">
        <h1>Guestbook</h1>
        <p>Leave a message and share your thoughts! All entries are reviewed before being published.</p>
      </header>

  <section class="entry-form-section glass-card-form">
        <h2>Leave a Message</h2>
  <form [formGroup]="entryForm" (ngSubmit)="submitEntry()" class="entry-form">
          <div class="form-group">
            <label for="name">Name *</label>
            <input 
              type="text" 
              id="name" 
              formControlName="name"
              placeholder="Your name"
              [class.error]="isFieldInvalid('name')">
            <div class="error-message" *ngIf="isFieldInvalid('name')">
              Name is required and must be at least 2 characters long
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email (optional)</label>
            <input 
              type="email" 
              id="email" 
              formControlName="email"
              placeholder="your@email.com"
              [class.error]="isFieldInvalid('email')">
            <div class="error-message" *ngIf="isFieldInvalid('email')">
              Please enter a valid email address
            </div>
          </div>

          <div class="form-group">
            <label for="website">Website (optional)</label>
            <input 
              type="url" 
              id="website" 
              formControlName="website"
              placeholder="https://yoursite.com"
              [class.error]="isFieldInvalid('website')">
            <div class="error-message" *ngIf="isFieldInvalid('website')">
              Please enter a valid URL
            </div>
          </div>

          <div class="form-group">
            <label for="message">Message *</label>
            <textarea 
              id="message" 
              formControlName="message"
              placeholder="Share your thoughts..."
              rows="4"
              [class.error]="isFieldInvalid('message')"></textarea>
            <div class="character-count">
              {{ entryForm.get('message')?.value?.length || 0 }}/1000
            </div>
            <div class="error-message" *ngIf="isFieldInvalid('message')">
              Message is required and must be between 10-1000 characters
            </div>
          </div>

          <button 
            type="submit" 
            class="submit-btn"
            [disabled]="entryForm.invalid || submitting">
            {{ submitting ? 'Submitting...' : 'Submit Message' }}
          </button>

          <div class="success-message" *ngIf="submitSuccess">
            Thank you! Your message has been submitted and will be reviewed shortly.
          </div>

          <div class="error-message" *ngIf="submitError">
            {{ submitError }}
          </div>
        </form>
      </section>

  <section class="entries-section">
        <h2>Messages ({{ entries.length }})</h2>
        
        <div class="entries-list" *ngIf="entries.length > 0">
          <article *ngFor="let entry of entries; trackBy: trackByEntryId" 
                   class="entry-card glass-card-small">
            <header class="entry-header">
              <div class="entry-author">
                <div class="author-avatar" *ngIf="entry.user?.avatar">
                  <img [src]="entry.user?.avatar" [alt]="entry.name">
                </div>
                <div class="author-info">
                  <h4 class="author-name">
                    <a *ngIf="entry.website" 
                       [href]="entry.website" 
                       target="_blank" 
                       rel="noopener nofollow">
                      {{ entry.name }}
                    </a>
                    <span *ngIf="!entry.website">{{ entry.name }}</span>
                  </h4>
                  <time class="entry-date">
                    {{ formatDate(entry.createdAt) }}
                  </time>
                </div>
              </div>
            </header>

            <div class="entry-content">
              <p>{{ entry.message }}</p>
            </div>
          </article>
        </div>

  <div class="empty-state glass-card-small" *ngIf="entries.length === 0 && !loading">
          <h3>No messages yet</h3>
          <p>Be the first to leave a message in the guestbook!</p>
        </div>

  <div class="loading-state glass-card-small" *ngIf="loading">
          <div class="spinner"></div>
          <p>Loading messages...</p>
        </div>
      </section>
    </div>
  `,
  styleUrls: ['./guestbook.component.scss']
})
export class GuestbookComponent implements OnInit, OnDestroy {
  entryForm: FormGroup;
  entries: GuestbookEntry[] = [];
  loading = true;
  submitting = false;
  submitSuccess = false;
  submitError: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private guestbookService: GuestbookService,
    private seoService: SEOService,
    private animationService: AnimationService
  ) {
    this.entryForm = this.createForm();
  }

  ngOnInit(): void {
    this.updateSEO();
    this.loadEntries();
    this.subscribeToRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.guestbookService.disconnect();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.email]],
      website: ['', [Validators.pattern(/^https?:\/\/.+/)]],
      message: ['', [
        Validators.required, 
        Validators.minLength(10), 
        Validators.maxLength(1000)
      ]]
    });
  }

  private updateSEO(): void {
    this.seoService.updateSEO({
      title: 'Guestbook - Leave a Message',
      description: 'Share your thoughts and connect with others in my digital guestbook. Leave a message and join the conversation!',
      url: '/guestbook',
      type: 'website'
    });
  }

  private loadEntries(): void {
    this.guestbookService.getEntries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (entries) => {
          this.entries = entries;
          this.loading = false;
          // Animate loaded entry cards using motion-based stagger
          setTimeout(() => {
            const nodes = Array.from(document.querySelectorAll('.entries-section .entry-card')) as HTMLElement[];
            if (nodes.length) {
              this.animationService.staggerWithMotion(
                nodes,
                { opacity: [0, 1], y: [18, 0] },
                { duration: 0.6, easing: 'ease-out' },
                80
              );
            }
            // Also animate empty / loading states if present
            const empties = Array.from(document.querySelectorAll('.entries-section .glass-card-small')) as HTMLElement[];
            if (empties.length && !nodes.length) {
              this.animationService.staggerWithMotion(empties, { opacity: [0, 1], y: [14, 0] }, { duration: 0.55 }, 90);
            }
          }, 20);
        },
        error: (error) => {
          console.error('Error loading entries:', error);
          this.loading = false;
        }
      });
  }

  private subscribeToRealTimeUpdates(): void {
    this.guestbookService.entries$
      .pipe(takeUntil(this.destroy$))
      .subscribe(entries => {
        this.entries = entries.filter(entry => entry.approved);
      });
  }

  submitEntry(): void {
    if (this.entryForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    this.submitError = null;
    this.submitSuccess = false;

    const entryData: CreateGuestbookEntry = this.entryForm.value;

    // Client-side validation
    const validationErrors = this.guestbookService.validateEntry(entryData);
    if (validationErrors.length > 0) {
      this.submitError = validationErrors.join(', ');
      this.submitting = false;
      return;
    }

    this.guestbookService.addEntry(entryData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.submitSuccess = true;
          this.entryForm.reset();
          this.submitting = false;
          
          // Hide success message after 5 seconds
          setTimeout(() => {
            this.submitSuccess = false;
          }, 5000);
        },
        error: (error) => {
          console.error('Error submitting entry:', error);
          this.submitError = error.error?.message || 'Failed to submit message. Please try again.';
          this.submitting = false;
        }
      });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.entryForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  private markFormGroupTouched(): void {
    Object.keys(this.entryForm.controls).forEach(key => {
      const control = this.entryForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - d.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  trackByEntryId(index: number, entry: GuestbookEntry): string {
    return entry.id;
  }
}