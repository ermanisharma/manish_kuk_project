import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface NewsletterSubscription {
  email: string;
  name?: string;
}

export interface EmailTemplate {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private readonly API_URL = '/api/email';

  constructor(private http: HttpClient) {}

  // Contact form submission
  sendContactEmail(formData: ContactFormData): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/contact`, formData);
  }

  // Newsletter subscription
  subscribeToNewsletter(subscription: NewsletterSubscription): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/newsletter/subscribe`, subscription);
  }

  // Unsubscribe from newsletter
  unsubscribeFromNewsletter(email: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/newsletter/unsubscribe`, { email });
  }

  // Send custom email (admin only)
  sendCustomEmail(emailData: EmailTemplate): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/send`, emailData);
  }

  // Get newsletter subscribers (admin only)
  getNewsletterSubscribers(): Observable<NewsletterSubscription[]> {
    return this.http.get<NewsletterSubscription[]>(`${this.API_URL}/newsletter/subscribers`);
  }

  // Get contact submissions (admin only)
  getContactSubmissions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/contact/submissions`);
  }

  // Mark contact submission as replied (admin only)
  markAsReplied(submissionId: string): Observable<{ success: boolean }> {
    return this.http.put<{ success: boolean }>(`${this.API_URL}/contact/${submissionId}/replied`, {});
  }

  // Validation helpers
  validateContactForm(formData: ContactFormData): string[] {
    const errors: string[] = [];

    if (!formData.name || formData.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (!formData.email || !this.isValidEmail(formData.email)) {
      errors.push('Please provide a valid email address');
    }

    if (!formData.message || formData.message.trim().length < 10) {
      errors.push('Message must be at least 10 characters long');
    }

    if (formData.message && formData.message.length > 2000) {
      errors.push('Message must be less than 2000 characters');
    }

    return errors;
  }

  validateEmail(email: string): boolean {
    return this.isValidEmail(email);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}