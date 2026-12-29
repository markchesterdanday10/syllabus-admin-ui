import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;

  function reset(): void {
    vi.restoreAllMocks();
    localStorage.clear();
    root.style.colorScheme = '';
  }

  beforeEach(reset);
  afterEach(reset);

  it('follows the system when nothing is stored', () => {
    expect(TestBed.inject(ThemeService).preference()).toBe('system');
    expect(root.style.colorScheme).toBe('');
  });

  it.each(['light', 'dark'] as const)('restores a stored %s preference', (preference) => {
    localStorage.setItem(THEME_STORAGE_KEY, preference);

    expect(TestBed.inject(ThemeService).preference()).toBe(preference);
    expect(root.style.colorScheme).toBe(preference);
  });

  it('ignores an invalid stored value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    expect(TestBed.inject(ThemeService).preference()).toBe('system');
    expect(root.style.colorScheme).toBe('');
  });

  it('applies and stores a new preference', () => {
    const theme = TestBed.inject(ThemeService);

    theme.setPreference('dark');

    expect(theme.preference()).toBe('dark');
    expect(root.style.colorScheme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('removes the override when going back to system', () => {
    const theme = TestBed.inject(ThemeService);
    theme.setPreference('dark');

    theme.setPreference('system');

    expect(root.style.colorScheme).toBe('');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('still switches themes when storage throws', () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);

    const theme = TestBed.inject(ThemeService);
    expect(theme.preference()).toBe('system');

    theme.setPreference('light');
    expect(theme.preference()).toBe('light');
    expect(root.style.colorScheme).toBe('light');
  });
});
