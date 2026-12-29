import { DOCUMENT, Service, inject, signal } from '@angular/core';

export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** Also read by the inline script in index.html, which applies the theme before the first paint. */
export const THEME_STORAGE_KEY = 'theme-preference';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly preferenceState = signal(this.readStored());

  readonly preference = this.preferenceState.asReadonly();

  constructor() {
    this.apply(this.preference());
  }

  setPreference(preference: ThemePreference): void {
    this.preferenceState.set(preference);
    this.apply(preference);
    this.store(preference);
  }

  /** With no inline value, the stylesheet's `light dark` follows the operating system. */
  private apply(preference: ThemePreference): void {
    this.document.documentElement.style.colorScheme = preference === 'system' ? '' : preference;
  }

  // Even reading the `localStorage` property can throw when the browser blocks site data.
  private readStored(): ThemePreference {
    try {
      const stored = this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY);
      return THEME_PREFERENCES.find((preference) => preference === stored) ?? 'system';
    } catch {
      return 'system';
    }
  }

  private store(preference: ThemePreference): void {
    try {
      this.document.defaultView?.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // The choice still applies until the page is reloaded.
    }
  }
}
