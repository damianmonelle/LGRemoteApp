import { StorageService } from './StorageService';

export interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    error: string;
    warning: string;
  };
}

export const themes: { [key: string]: Theme } = {
  light: {
    name: 'Light',
    colors: {
      primary: '#007bff',
      secondary: '#6c757d',
      background: '#f8f9fa',
      surface: '#ffffff',
      text: '#212529',
      textSecondary: '#6c757d',
      border: '#e9ecef',
      success: '#28a745',
      error: '#dc3545',
      warning: '#ffc107',
    },
  },
  dark: {
    name: 'Dark',
    colors: {
      primary: '#0d6efd',
      secondary: '#adb5bd',
      background: '#121212',
      surface: '#1e1e1e',
      text: '#ffffff',
      textSecondary: '#adb5bd',
      border: '#333333',
      success: '#198754',
      error: '#dc3545',
      warning: '#ffc107',
    },
  },
  blue: {
    name: 'Blue',
    colors: {
      primary: '#0d6efd',
      secondary: '#6f42c1',
      background: '#e3f2fd',
      surface: '#ffffff',
      text: '#0d47a1',
      textSecondary: '#1976d2',
      border: '#bbdefb',
      success: '#28a745',
      error: '#dc3545',
      warning: '#ffc107',
    },
  },
};

export class ThemeService {
  private static instance: ThemeService;
  private currentTheme: string = 'light';

  private constructor() {}

  public static getInstance(): ThemeService {
    if (!ThemeService.instance) {
      ThemeService.instance = new ThemeService();
    }
    return ThemeService.instance;
  }

  async loadTheme(): Promise<void> {
    try {
      const savedTheme = await StorageService.getItem('theme');
      if (savedTheme && themes[savedTheme]) {
        this.currentTheme = savedTheme;
        console.log(`[ThemeService] Loaded theme: ${savedTheme}`);
      }
    } catch (error) {
      console.error('[ThemeService] Error loading theme:', error);
    }
  }

  async setTheme(themeName: string): Promise<void> {
    if (themes[themeName]) {
      this.currentTheme = themeName;
      await StorageService.setItem('theme', themeName);
      console.log(`[ThemeService] Theme set to: ${themeName}`);
    }
  }

  getCurrentTheme(): Theme {
    return themes[this.currentTheme] || themes.light;
  }

  getCurrentThemeName(): string {
    return this.currentTheme;
  }

  getAvailableThemes(): Theme[] {
    return Object.values(themes);
  }
}

