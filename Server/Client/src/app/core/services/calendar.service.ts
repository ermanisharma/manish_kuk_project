import { Injectable, DOCUMENT } from '@angular/core';
import { Inject } from '@angular/core';

export interface CalendarConfig {
  calLink: string;
  theme?: 'light' | 'dark';
  hideEventTypeDetails?: boolean;
  layout?: 'month_view' | 'column_view';
}

@Injectable({
  providedIn: 'root'
})
export class CalendarService {
  private calScriptLoaded = false;

  constructor(@Inject(DOCUMENT) private document: Document) {}

  // Load Cal.com embed script
  loadCalScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.calScriptLoaded) {
        resolve();
        return;
      }

      const script = this.document.createElement('script');
      script.src = 'https://app.cal.com/embed/embed.js';
      script.async = true;
      script.onload = () => {
        this.calScriptLoaded = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Cal.com script'));
      
      this.document.head.appendChild(script);
    });
  }

  // Initialize Cal embed
  async initializeCalEmbed(elementId: string, config: CalendarConfig): Promise<void> {
    await this.loadCalScript();

    const element = this.document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with id "${elementId}" not found`);
    }

    // Set Cal.com embed attributes
    element.setAttribute('data-cal-link', config.calLink);
    element.setAttribute('data-cal-config', JSON.stringify({
      theme: config.theme || 'light',
      hideEventTypeDetails: config.hideEventTypeDetails || false,
      layout: config.layout || 'month_view'
    }));

    // Initialize Cal embed
    (window as any).Cal?.('init', {
      origin: 'https://app.cal.com'
    });
  }

  // Create inline calendar embed
  createInlineEmbed(config: CalendarConfig): string {
    const calConfig = {
      theme: config.theme || 'light',
      hideEventTypeDetails: config.hideEventTypeDetails || false,
      layout: config.layout || 'month_view'
    };

    return `
      <div class="cal-embed" 
           data-cal-link="${config.calLink}"
           data-cal-config='${JSON.stringify(calConfig)}'>
      </div>
    `;
  }

  // Open Cal.com popup
  async openCalPopup(config: CalendarConfig): Promise<void> {
    await this.loadCalScript();

    (window as any).Cal?.('init', {
      origin: 'https://app.cal.com'
    });

    (window as any).Cal?.('openModal', config.calLink, {
      theme: config.theme || 'light'
    });
  }

  // Preload specific calendar
  async preloadCalendar(calLink: string): Promise<void> {
    await this.loadCalScript();

    (window as any).Cal?.('preload', {
      calLink: calLink
    });
  }

  // Get available time slots (if using Cal.com API)
  // Note: This would require Cal.com API access and proper authentication
  // async getAvailableSlots(eventTypeId: string, startDate: string, endDate: string): Promise<any[]> {
  //   // Implementation would depend on Cal.com API integration
  //   // This is a placeholder for future API integration
  //   return [];
  // }

  // Utility method to generate Cal.com URL
  generateCalUrl(username: string, eventType: string, params?: Record<string, string>): string {
    let url = `https://cal.com/${username}/${eventType}`;
    
    if (params) {
      const searchParams = new URLSearchParams(params);
      url += `?${searchParams.toString()}`;
    }

    return url;
  }

  // Validate Cal.com link format
  isValidCalLink(link: string): boolean {
    const calLinkRegex = /^[a-zA-Z0-9-_]+\/[a-zA-Z0-9-_]+$/;
    return calLinkRegex.test(link);
  }
}