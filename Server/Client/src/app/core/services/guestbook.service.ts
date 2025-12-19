import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  email?: string;
  website?: string;
  approved: boolean;
  userId?: string;
  user?: {
    id: string;
    name: string;
    avatar?: string;
  };
  createdAt: Date;
}

export interface CreateGuestbookEntry {
  name: string;
  message: string;
  email?: string;
  website?: string;
}

@Injectable({
  providedIn: 'root'
})
export class GuestbookService {
  private readonly API_URL = '/api/guestbook';
  private socket!: Socket;
  private entriesSubject = new BehaviorSubject<GuestbookEntry[]>([]);

  public entries$ = this.entriesSubject.asObservable();

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {
    // Only initialize realtime socket & subscriptions in the browser
    if (isPlatformBrowser(this.platformId)) {
      this.initializeSocket();
    }
    // HTTP calls are safe on server but avoid socket emissions
    this.loadEntries();
  }

  private initializeSocket(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return; // SSR safety
    }
    this.socket = io('/guestbook', { autoConnect: true });

    // Listen for real-time updates
    this.socket.on('entry:added', (entry: GuestbookEntry) => {
      const currentEntries = this.entriesSubject.value;
      this.entriesSubject.next([entry, ...currentEntries]);
    });

    this.socket.on('entry:approved', (entryId: string) => {
      const currentEntries = this.entriesSubject.value;
      const updatedEntries = currentEntries.map(entry =>
        entry.id === entryId ? { ...entry, approved: true } : entry
      );
      this.entriesSubject.next(updatedEntries);
    });

    this.socket.on('entry:deleted', (entryId: string) => {
      const currentEntries = this.entriesSubject.value;
      const updatedEntries = currentEntries.filter(entry => entry.id !== entryId);
      this.entriesSubject.next(updatedEntries);
    });
  }

  // Get all approved entries
  getEntries(): Observable<GuestbookEntry[]> {
    return this.http.get<GuestbookEntry[]>(this.API_URL)
      .pipe(
        tap(entries => this.entriesSubject.next(entries))
      );
  }

  // Get all entries (admin only)
  getAllEntries(): Observable<GuestbookEntry[]> {
    return this.http.get<GuestbookEntry[]>(`${this.API_URL}/all`)
      .pipe(
        tap(entries => this.entriesSubject.next(entries))
      );
  }

  // Get pending entries (admin only)
  getPendingEntries(): Observable<GuestbookEntry[]> {
    return this.http.get<GuestbookEntry[]>(`${this.API_URL}/pending`);
  }

  // Add new entry
  addEntry(entryData: CreateGuestbookEntry): Observable<GuestbookEntry> {
    return this.http.post<GuestbookEntry>(this.API_URL, entryData)
      .pipe(
        tap(newEntry => {
          // Emit through socket for real-time updates
          if (isPlatformBrowser(this.platformId)) {
            this.socket.emit('entry:create', newEntry);
          }
        })
      );
  }

  // Approve entry (admin only)
  approveEntry(entryId: string): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/${entryId}/approve`, {})
      .pipe(
        tap(() => {
          if (isPlatformBrowser(this.platformId)) {
            this.socket.emit('entry:approve', entryId);
          }
        })
      );
  }

  // Delete entry (admin only)
  deleteEntry(entryId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${entryId}`)
      .pipe(
        tap(() => {
          if (isPlatformBrowser(this.platformId)) {
            this.socket.emit('entry:delete', entryId);
          }
        })
      );
  }

  // Update entry (admin only)
  updateEntry(entryId: string, updateData: Partial<GuestbookEntry>): Observable<GuestbookEntry> {
    return this.http.put<GuestbookEntry>(`${this.API_URL}/${entryId}`, updateData)
      .pipe(
        tap(updatedEntry => {
          const currentEntries = this.entriesSubject.value;
          const updatedEntries = currentEntries.map(entry =>
            entry.id === entryId ? updatedEntry : entry
          );
          this.entriesSubject.next(updatedEntries);
        })
      );
  }

  // Get entry statistics
  getStats(): Observable<{
    total: number;
    approved: number;
    pending: number;
    todayCount: number;
  }> {
    return this.http.get<{
      total: number;
      approved: number;
      pending: number;
      todayCount: number;
    }>(`${this.API_URL}/stats`);
  }

  private loadEntries(): void {
    this.getEntries().subscribe();
  }

  // Validation helpers
  validateEntry(entry: CreateGuestbookEntry): string[] {
    const errors: string[] = [];

    if (!entry.name || entry.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }

    if (!entry.message || entry.message.trim().length < 10) {
      errors.push('Message must be at least 10 characters long');
    }

    if (entry.message && entry.message.length > 1000) {
      errors.push('Message must be less than 1000 characters');
    }

    if (entry.email && !this.isValidEmail(entry.email)) {
      errors.push('Please provide a valid email address');
    }

    if (entry.website && !this.isValidUrl(entry.website)) {
      errors.push('Please provide a valid website URL');
    }

    return errors;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Cleanup
  disconnect(): void {
    if (this.socket && isPlatformBrowser(this.platformId)) {
      this.socket.disconnect();
    }
  }
}