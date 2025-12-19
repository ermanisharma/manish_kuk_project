/**
 * ZUSTAND GLOBAL STATE STORE
 * 
 * Purpose: Centralized state management for application-wide settings
 * and user preferences using Zustand library.
 * 
 * Why Zustand?
 * - Lightweight alternative to NgRx for simple state management
 * - Zero boilerplate with minimal configuration
 * - React-like hooks API adapted for Angular
 * - Great for theme, preferences, and UI state
 * - Better performance with selective updates
 * 
 * Note: While Zustand is React-oriented, we're using it for non-Angular
 * specific state that can be integrated with Angular through services
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ============================================
// TYPE DEFINITIONS
// ============================================

export type ThemeMode = 'light' | 'dark' | 'auto';
export type AnimationSpeed = 'slow' | 'normal' | 'fast' | 'none';

export interface UserPreferences {
  theme: ThemeMode;
  reducedMotion: boolean;
  animationSpeed: AnimationSpeed;
  fontSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
}

export interface UIState {
  isSearchOpen: boolean;
  isSidebarOpen: boolean;
  isLoading: boolean;
  currentPage: string;
}

export interface AppState {
  // User preferences
  preferences: UserPreferences;
  
  // UI state
  ui: UIState;
  
  // Actions
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setReducedMotion: (enabled: boolean) => void;
  setAnimationSpeed: (speed: AnimationSpeed) => void;
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  setHighContrast: (enabled: boolean) => void;
  
  setSearchOpen: (isOpen: boolean) => void;
  setSidebarOpen: (isOpen: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setCurrentPage: (page: string) => void;
  
  resetPreferences: () => void;
}

// ============================================
// DEFAULT STATE VALUES
// ============================================

const defaultPreferences: UserPreferences = {
  theme: 'auto',
  reducedMotion: false,
  animationSpeed: 'normal',
  fontSize: 'medium',
  highContrast: false,
};

const defaultUIState: UIState = {
  isSearchOpen: false,
  isSidebarOpen: false,
  isLoading: false,
  currentPage: '/',
};

// ============================================
// ZUSTAND STORE IMPLEMENTATION
// ============================================

/**
 * Main application store with persistence
 * Persists preferences to localStorage automatically
 */
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      preferences: defaultPreferences,
      ui: defaultUIState,
      
      // Theme actions
      setTheme: (theme) => 
        set((state) => ({
          preferences: { ...state.preferences, theme },
        })),
      
      toggleTheme: () => 
        set((state) => {
          const currentTheme = state.preferences.theme;
          const newTheme = currentTheme === 'light' ? 'dark' : 'light';
          return {
            preferences: { ...state.preferences, theme: newTheme },
          };
        }),
      
      setReducedMotion: (reducedMotion) => 
        set((state) => ({
          preferences: { ...state.preferences, reducedMotion },
        })),
      
      setAnimationSpeed: (animationSpeed) => 
        set((state) => ({
          preferences: { ...state.preferences, animationSpeed },
        })),
      
      setFontSize: (fontSize) => 
        set((state) => ({
          preferences: { ...state.preferences, fontSize },
        })),
      
      setHighContrast: (highContrast) => 
        set((state) => ({
          preferences: { ...state.preferences, highContrast },
        })),
      
      // UI state actions
      setSearchOpen: (isSearchOpen) => 
        set((state) => ({
          ui: { ...state.ui, isSearchOpen },
        })),
      
      setSidebarOpen: (isSidebarOpen) => 
        set((state) => ({
          ui: { ...state.ui, isSidebarOpen },
        })),
      
      setLoading: (isLoading) => 
        set((state) => ({
          ui: { ...state.ui, isLoading },
        })),
      
      setCurrentPage: (currentPage) => 
        set((state) => ({
          ui: { ...state.ui, currentPage },
        })),
      
      // Reset to defaults
      resetPreferences: () => 
        set(() => ({
          preferences: defaultPreferences,
        })),
    }),
    {
      name: 'portfolio-app-storage', // localStorage key
      partialize: (state) => ({ 
        preferences: state.preferences // Only persist preferences, not UI state
      }),
    }
  )
);

// ============================================
// SELECTORS (for better performance)
// ============================================

export const selectTheme = (state: AppState) => state.preferences.theme;
export const selectPreferences = (state: AppState) => state.preferences;
export const selectUIState = (state: AppState) => state.ui;
export const selectIsLoading = (state: AppState) => state.ui.isLoading;
