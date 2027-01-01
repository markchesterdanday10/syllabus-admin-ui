import { DOCUMENT, Service, inject, signal } from '@angular/core';
import { THEME_PREFERENCES } from '../../shared/constant/theme.constant';
import { ThemePreference } from '../../shared/type/theme-preference.type';
import { THEME_STORAGE_KEY } from './theme.service.constant';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  // Optional because jsdom, which runs the specs, does not have it.
  private readonly systemDark = this.document.defaultView?.matchMedia?.(
    '(prefers-color-scheme: dark)',
  );
  private readonly preferenceState = signal(this.readStored());

  readonly preference = this.preferenceState.asReadonly();

  constructor() {
    this.apply();
    this.systemDark?.addEventListener('change', () => this.apply());
  }

  setPreference(preference: ThemePreference): void {
    this.preferenceState.set(preference);
    this.apply();
    this.store(preference);
  }

  /**
   * The browser's own controls and `light-dark()` read `color-scheme`, which follows the operating
   * system when there is no inline value. Spartan reads the `dark` class, which cannot do that by itself.
   */
  private apply(): void {
    const root = this.document.documentElement;
    const preference = this.preference();
    const followsSystem = preference === 'system';
    root.style.colorScheme = followsSystem ? '' : preference;
    root.classList.toggle(
      'dark',
      followsSystem ? !!this.systemDark?.matches : preference === 'dark',
    );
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
