import { Component, Input, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CalendarService,
  CalendarConfig,
} from '../../core/services/calendar.service';

@Component({
  selector: 'app-calendar-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar-widget">
      <div class="calendar-header" *ngIf="showHeader">
        <h3>{{ title }}</h3>
        <p *ngIf="description">{{ description }}</p>
      </div>

      <div
        class="calendar-embed"
        #calendarContainer
        [id]="elementId"
        data-cal-link=""
        data-cal-config=""
      ></div>

      <div class="calendar-buttons" *ngIf="showButtons">
        <button (click)="openPopup()" class="calendar-btn popup-btn">
          Schedule Meeting
        </button>
        <button (click)="openInline()" class="calendar-btn inline-btn">
          View Calendar
        </button>
      </div>

      <div class="loading-state" *ngIf="loading">
        <div class="spinner"></div>
        <p>Loading calendar...</p>
      </div>

      <div class="error-state" *ngIf="error">
        <p>{{ error }}</p>
        <button (click)="retry()" class="retry-btn">Try Again</button>
      </div>
    </div>
  `,
  styles: [
    `
      .calendar-widget {
        max-width: 100%;
        margin: 0 auto;
        padding: 1rem;
        border: 1px solid var(--border-medium);
        border-radius: 12px;
        background: var(--bg-card);

        .calendar-header {
          text-align: center;
          margin-bottom: 1.5rem;

          h3 {
            margin: 0 0 0.5rem 0;
            color: var(--text-primary);
            font-size: 1.25rem;
            font-weight: 600;
          }

          p {
            margin: 0;
            color: var(--text-secondary);
            font-size: 0.875rem;
          }
        }

        .calendar-embed {
          min-height: 400px;
          width: 100%;
        }

        .calendar-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 1.5rem;
          flex-wrap: wrap;

          .calendar-btn {
            padding: 0.75rem 1.5rem;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;

            &.popup-btn {
              background: var(--accent-blue);
              color: white;

              &:hover {
                background: var(--accent-blue);
              }
            }

            &.inline-btn {
              background: var(--bg-secondary);
              color: var(--text-secondary);
              border: 1px solid var(--bg-card);

              &:hover {
                background: var(--bg-elevated);
              }
            }
          }
        }

        .loading-state,
        .error-state {
          text-align: center;
          padding: 2rem;

          .spinner {
            width: 32px;
            height: 32px;
            border: 3px solid var(--glass-border);
            border-top: 3px solid var(--accent-blue);
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
          }

          p {
            color: #6b7280;
            margin-bottom: 1rem;
          }

          .retry-btn {
            background: var(--accent-blue);
            color: white;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 6px;
            cursor: pointer;

            &:hover {
              background: var(--accent-blue);
            }
          }
        }
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 768px) {
        .calendar-widget {
          padding: 0.75rem;

          .calendar-embed {
            min-height: 300px;
          }

          .calendar-buttons {
            .calendar-btn {
              padding: 0.625rem 1.25rem;
              font-size: 0.875rem;
            }
          }
        }
      }
    `,
  ],
})
export class CalendarWidgetComponent implements OnInit {
  @ViewChild('calendarContainer') calendarContainer!: ElementRef;

  @Input() calLink!: string;
  @Input() theme: 'light' | 'dark' = 'light';
  @Input() layout: 'month_view' | 'column_view' = 'month_view';
  @Input() hideEventTypeDetails = false;
  @Input() title = 'Schedule a Meeting';
  @Input() description = 'Select a time that works for you';
  @Input() showHeader = true;
  @Input() showButtons = false;
  @Input() elementId = 'cal-embed-' + Math.random().toString(36).substr(2, 9);

  loading = true;
  error: string | null = null;
  config!: CalendarConfig;

  constructor(private calendarService: CalendarService) {}

  ngOnInit(): void {
    if (!this.calLink) {
      this.error = 'Calendar link is required';
      this.loading = false;
      return;
    }

    if (!this.calendarService.isValidCalLink(this.calLink)) {
      this.error = 'Invalid calendar link format';
      this.loading = false;
      return;
    }

    this.config = {
      calLink: this.calLink,
      theme: this.theme,
      layout: this.layout,
      hideEventTypeDetails: this.hideEventTypeDetails,
    };

    this.initializeCalendar();
  }

  private async initializeCalendar(): Promise<void> {
    try {
      this.loading = true;
      this.error = null;

      await this.calendarService.initializeCalEmbed(
        this.elementId,
        this.config,
      );

      this.loading = false;
    } catch (error) {
      console.error('Error initializing calendar:', error);
      this.error = 'Failed to load calendar. Please try again.';
      this.loading = false;
    }
  }

  async openPopup(): Promise<void> {
    try {
      await this.calendarService.openCalPopup(this.config);
    } catch (error) {
      console.error('Error opening calendar popup:', error);
    }
  }

  openInline(): void {
    // Toggle visibility or reinitialize
    this.initializeCalendar();
  }

  retry(): void {
    this.initializeCalendar();
  }
}
