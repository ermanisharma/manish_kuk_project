import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiResponse, User as ApiUser, AuthResponse as ApiAuthResponse, RegisterRequest } from '../models/api.models';

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  
  private readonly API_URL = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<ApiUser | null>(null);
  private tokenExpirationTimer: ReturnType<typeof setTimeout> | null = null;

  public currentUser$ = this.currentUserSubject.asObservable();
  public isLoggedIn$ = this.currentUser$.pipe(
    map(user => !!user)
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.initializeAuth();
    }
  }

  private initializeAuth(): void {
    const token = this.getStoredToken();
    if (token && !this.isTokenExpired(token)) {
      this.validateToken().subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.setCurrentUser(response.data);
          }
        },
        error: () => this.logout()
      });
    }
  }

  // OAuth Login Methods
  loginWithGitHub(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.location.href = `${this.API_URL}/github`;
    }
  }

  loginWithGoogle(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.location.href = `${this.API_URL}/google`;
    }
  }

  // Traditional Login
  login(credentials: LoginCredentials): Observable<ApiResponse<ApiAuthResponse>> {
    return this.http.post<ApiResponse<ApiAuthResponse>>(`${this.API_URL}/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleAuthResponse(response.data);
          }
        }),
        catchError(error => {
          console.error('Login failed:', error);
          return throwError(() => error);
        })
      );
  }

  // Register
  register(userData: RegisterRequest): Observable<ApiResponse<ApiAuthResponse>> {
    return this.http.post<ApiResponse<ApiAuthResponse>>(`${this.API_URL}/register`, userData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.handleAuthResponse(response.data);
          }
        }),
        catchError(error => {
          console.error('Registration failed:', error);
          return throwError(() => error);
        })
      );
  }

  // Logout
  logout(): void {
    this.clearStoredAuth();
    this.currentUserSubject.next(null);
    this.clearTokenExpirationTimer();
    if (isPlatformBrowser(this.platformId)) {
      this.router.navigate(['/']);
    }
    
    // Optional: Call backend logout endpoint
    this.http.post(`${this.API_URL}/logout`, {}).subscribe();
  }

  // Token Management
  refreshToken(): Observable<ApiResponse<ApiAuthResponse>> {
    if (!isPlatformBrowser(this.platformId)) {
      return throwError(() => new Error('Refresh token not available on server'));
    }
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token'));
    }

    return this.http.post<ApiResponse<ApiAuthResponse>>(`${this.API_URL}/refresh`, { 
      refreshToken 
    }).pipe(
      tap(response => {
        if (response.success && response.data) {
          this.handleAuthResponse(response.data);
        }
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  private validateToken(): Observable<ApiResponse<ApiUser>> {
    return this.http.get<ApiResponse<ApiUser>>(`${this.API_URL}/me`);
  }

  private handleAuthResponse(response: ApiAuthResponse): void {
    const { user, token, refreshToken, expiresIn } = response;
    
    // Store tokens
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('accessToken', token);
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
    }
    
    // Set user
    this.setCurrentUser(user);
    
    // Set token expiration timer
    this.setTokenExpirationTimer(expiresIn);
  }

  private setCurrentUser(user: ApiUser): void {
    this.currentUserSubject.next(user);
  }

  private getStoredToken(): string | null {
  if (!isPlatformBrowser(this.platformId)) return null;
  return localStorage.getItem('accessToken');
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  }

  private setTokenExpirationTimer(expiresIn: number): void {
    this.clearTokenExpirationTimer();
    
    // Refresh token 5 minutes before expiration
    const refreshTime = (expiresIn - 300) * 1000;
    
    this.tokenExpirationTimer = setTimeout(() => {
      this.refreshToken().subscribe({
        error: () => this.logout()
      });
    }, refreshTime);
  }

  private clearTokenExpirationTimer(): void {
    if (this.tokenExpirationTimer) {
      clearTimeout(this.tokenExpirationTimer);
      this.tokenExpirationTimer = null;
    }
  }

  private clearStoredAuth(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }

  // Utility Methods
  getCurrentUser(): ApiUser | null {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return this.getStoredToken();
  }

  isAuthenticated(): boolean {
    const token = this.getStoredToken();
    return !!token && !this.isTokenExpired(token);
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }
}