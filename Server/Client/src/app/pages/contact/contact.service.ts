// src/app/features/contact/contact.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Define the interface for the message payload
interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

@Injectable({
  // The service is provided at the root level (default for standalone)
  providedIn: 'root',
})
export class ContactService {
  // 💡 Recommendation: Use environment variables for the baseURL
  private contactUrl = 'http://localhost:5220/api/contact';

  constructor(private http: HttpClient) {}

  /**
   * Sends the contact form data to the backend API.
   * @param data The contact message object.
   * @returns An Observable of the API response.
   */
  sendMessage(data: ContactMessage): Observable<any> {
    // HttpClient.post returns an Observable that completes after the request.
    return this.http.post(this.contactUrl, data);
  }
}
