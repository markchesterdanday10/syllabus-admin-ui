import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { THEME_STORAGE_KEY } from './theme.service.constant';

describe('ThemeService', () => {
  const root = document.documentElement;

  /** jsdom has no `matchMedia`. Returns a function that changes the operating system's setting. */
  function stubSystem(theme: 'light' | 'dark'): (theme: 'light' | 'dark') => void {
    const query = Object.assign(new EventTarget(), { matches: theme === 'dark' });
    vi.stubGlobal('matchMedia', () => query);
    return (theme) => {
      query.matches = theme === 'dark';
      query.dispatchEvent(new Event('change'));
    };
  }

  /** What Material and what spartan follow. */
  function applied(): { colorScheme: string; dark: boolean } {
    return { colorScheme: root.style.colorScheme, dark: root.classList.contains('dark') };
  }

  function reset(): void {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    root.style.colorScheme = '';
    root.classList.remove('dark');
  }

  beforeEach(reset);
  afterEach(reset);

  it.each([
    ['light', false],
    ['dark', true],
  ] as const)('follows a %s system when nothing is stored', (system, dark) => {
    stubSystem(system);

    expect(TestBed.inject(ThemeService).preference()).toBe('system');
    expect(applied()).toEqual({ colorScheme: '', dark });
  });

  it.each([
    ['light', 'dark', false],
    ['dark', 'light', true],
  ] as const)('restores a stored %s preference on a %s system', (preference, system, dark) => {
    stubSystem(system);
    localStorage.setItem(THEME_STORAGE_KEY, preference);

    expect(TestBed.inject(ThemeService).preference()).toBe(preference);
    expect(applied()).toEqual({ colorScheme: preference, dark });
  });

  it.each(['system', 'sepia'])('follows the system when "%s" is stored', (stored) => {
    stubSystem('dark');
    localStorage.setItem(THEME_STORAGE_KEY, stored);

    expect(TestBed.inject(ThemeService).preference()).toBe('system');
    expect(applied()).toEqual({ colorScheme: '', dark: true });
  });

  it('corrects what the page started with', () => {
    root.classList.add('dark');
    stubSystem('light');

    TestBed.inject(ThemeService);

    expect(applied()).toEqual({ colorScheme: '', dark: false });
  });

  it('follows the system while the app is open', () => {
    const changeSystem = stubSystem('light');
    TestBed.inject(ThemeService);

    changeSystem('dark');
    expect(applied()).toEqual({ colorScheme: '', dark: true });

    changeSystem('light');
    expect(applied()).toEqual({ colorScheme: '', dark: false });
  });

  it.each([
    ['light', 'dark', false],
    ['dark', 'light', true],
  ] as const)('keeps a chosen %s theme when the system turns %s', (preference, system, dark) => {
    const changeSystem = stubSystem(preference);
    TestBed.inject(ThemeService).setPreference(preference);

    changeSystem(system);

    expect(applied()).toEqual({ colorScheme: preference, dark });
  });

  it('applies and stores a new preference', () => {
    const theme = TestBed.inject(ThemeService);

    theme.setPreference('dark');

    expect(theme.preference()).toBe('dark');
    expect(applied()).toEqual({ colorScheme: 'dark', dark: true });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('removes the override when going back to system', () => {
    const changeSystem = stubSystem('light');
    const theme = TestBed.inject(ThemeService);
    theme.setPreference('light');
    changeSystem('dark');

    theme.setPreference('system');

    expect(applied()).toEqual({ colorScheme: '', dark: true });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('system');
  });

  it('still switches themes when storage throws', () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    stubSystem('dark');

    const theme = TestBed.inject(ThemeService);
    expect(theme.preference()).toBe('system');
    expect(applied()).toEqual({ colorScheme: '', dark: true });

    theme.setPreference('light');
    expect(theme.preference()).toBe('light');
    expect(applied()).toEqual({ colorScheme: 'light', dark: false });
  });
});
