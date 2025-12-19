/**
 * STORE SERVICE - Angular Wrapper for Zustand Store
 * 
 * Purpose: Provides Angular-friendly interface to Zustand store
 * with RxJS observables for reactive programming patterns.
 * 
 * Why this wrapper?
 * - Bridges Zustand (React-style) with Angular's dependency injection
 * - Converts Zustand subscriptions to RxJS observables
 * - Maintains Angular best practices while using Zustand's simplicity
 * - Enables use in Angular components, guards, and interceptors
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { 
  useAppStore, 
  ThemeMode, 
  AnimationSpeed, 
  UserPreferences,
  UIState,
  AppState 
} from '../stores/app.store';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  private store = useAppStore;
  
  // Observable state streams
  private stateSubject = new BehaviorSubject<AppState>(this.store.getState());
  public state$ = this.stateSubject.asObservable();
  
  // Specific observable streams for common use cases
  public theme$ = this.state$.pipe(
    map(state => state.preferences.theme),
    distinctUntilChanged()
  );
  
  public preferences$ = this.state$.pipe(
    map(state => state.preferences),
    distinctUntilChanged()
  );
  
  public uiState$ = this.state$.pipe(
    map(state => state.ui),
    distinctUntilChanged()
  );
  
  public isLoading$ = this.state$.pipe(
    map(state => state.ui.isLoading),
    distinctUntilChanged()
  );

  constructor() {
    // Subscribe to Zustand store changes and emit to RxJS subjects
    this.store.subscribe((state) => {
      this.stateSubject.next(state);
    });
  }

  // ============================================
  // PREFERENCE GETTERS
  // ============================================
  
  getTheme(): ThemeMode {
    return this.store.getState().preferences.theme;
  }
  
  getPreferences(): UserPreferences {
    return this.store.getState().preferences;
  }
  
  getUIState(): UIState {
    return this.store.getState().ui;
  }

  // ============================================
  // PREFERENCE SETTERS
  // ============================================
  
  setTheme(theme: ThemeMode): void {
    this.store.getState().setTheme(theme);
  }
  
  toggleTheme(): void {
    this.store.getState().toggleTheme();
  }
  
  setReducedMotion(enabled: boolean): void {
    this.store.getState().setReducedMotion(enabled);
  }
  
  setAnimationSpeed(speed: AnimationSpeed): void {
    this.store.getState().setAnimationSpeed(speed);
  }
  
  setFontSize(size: 'small' | 'medium' | 'large'): void {
    this.store.getState().setFontSize(size);
  }
  
  setHighContrast(enabled: boolean): void {
    this.store.getState().setHighContrast(enabled);
  }

  // ============================================
  // UI STATE SETTERS
  // ============================================
  
  setSearchOpen(isOpen: boolean): void {
    this.store.getState().setSearchOpen(isOpen);
  }
  
  setSidebarOpen(isOpen: boolean): void {
    this.store.getState().setSidebarOpen(isOpen);
  }
  
  setLoading(isLoading: boolean): void {
    this.store.getState().setLoading(isLoading);
  }
  
  setCurrentPage(page: string): void {
    this.store.getState().setCurrentPage(page);
  }

  // ============================================
  // UTILITY METHODS
  // ============================================
  
  resetPreferences(): void {
    this.store.getState().resetPreferences();
  }
  
  /**
   * Get current state snapshot
   */
  getSnapshot(): AppState {
    return this.store.getState();
  }
  
  /**
   * Subscribe to specific state slice
   */
  select<T>(selector: (state: AppState) => T): Observable<T> {
    return this.state$.pipe(
      map(selector),
      distinctUntilChanged()
    );
  }
}
