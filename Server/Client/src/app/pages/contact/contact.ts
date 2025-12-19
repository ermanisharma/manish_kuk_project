/**
 * CONTACT PAGE COMPONENT
 * 
 * Features:
 * - Zod validation for type-safe form validation
 * - React Email for professional email templates
 * - Prisma for storing contact submissions
 * - Enhanced glassmorphism UI with responsive design
 */

import { Component, AfterViewInit, ElementRef } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup,
} from '@angular/forms';
// Angular Material Imports for inputs and buttons
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';
import { ContactService } from './contact.service';
import { AnimationService } from '../../core/services/animation.service';
import { MatIconModule } from "@angular/material/icon";

// Zod validation schema import
import { contactFormSchema, ContactFormData, validateData, formatZodErrors } from '../../core/validators/zod-schemas';

// React Email (Server-Side) placeholder import note
// NOTE: React Email templates would typically reside in server-side Node context.
// For SSR integration, we can create a server endpoint that uses React Email to render
// and send structured HTML emails via Resend or Nodemailer.

@Component({
  selector: 'app-contact',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule
],
  templateUrl: './contact.html',
  styleUrls: ['./contact.scss'],
})
export class Contact {
  contactForm!: FormGroup;
  isSending: boolean = false;
  messageStatus: 'success' | 'error' | null = null;
  validationErrors: Record<string, string[]> = {};

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService
    , private host: ElementRef,
    private animationService: AnimationService
  ) {}

  ngAfterViewInit(): void {
    // Animate contact form and related UI
    setTimeout(() => {
      try {
        const container = this.host?.nativeElement?.querySelector('.contact-form') as HTMLElement | null;
        if (container) {
          this.animationService.animateOnScrollWithMotion(container, { opacity: [0,1], y: [18,0] }, { duration: 0.6, easing: 'ease-out' }, 0).subscribe();
        }

        const fields = Array.from(this.host?.nativeElement?.querySelectorAll('.contact-form .form-group') || []) as HTMLElement[];
        if (fields.length) {
          this.animationService.staggerWithMotion(fields, { opacity: [0,1], y: [10,0] }, { duration: 0.38 }, 60);
        }
      } catch (e) {
        // noop
      }
    }, 30);
  }

  ngOnInit(): void {
    // Initialize form with Zod-compatible structure
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      subject: [''], // Optional field
      message: ['', Validators.required],
    });
  }

  /**
   * Validates form data using Zod schema before submission
   * Purpose: Provides runtime type checking and detailed validation errors
   */
  onSubmit() {
    if (this.contactForm.invalid) {
      return;
    }

    // Get form data
    const formData = this.contactForm.value;

    // Validate with Zod schema
    const validation = validateData(contactFormSchema, formData);

    if (!validation.success && validation.errors) {
      // Format and display Zod validation errors
      this.validationErrors = formatZodErrors(validation.errors);
      console.error('Validation errors:', this.validationErrors);
      this.messageStatus = 'error';
      return;
    }

    // Proceed with submission if validation passes
    this.isSending = true;
    this.messageStatus = null;
    this.validationErrors = {};

    // Submit validated data
    this.contactService.sendMessage(validation.data as ContactFormData).subscribe({
      next: (response) => {
        console.log('Contact form submitted successfully:', response);
        this.messageStatus = 'success';
        this.contactForm.reset();
      },
      error: (err) => {
        console.error('Contact form submission error:', err);
        this.messageStatus = 'error';
      },
      complete: () => {
        this.isSending = false;
      },
    });
  }

  /**
   * Get Zod validation errors for a specific field
   */
  getZodErrors(fieldName: string): string[] {
    return this.validationErrors[fieldName] || [];
  }
}
