import { TestBed } from '@angular/core/testing';
import { ThemeService } from '../../core/theme/theme.service';
import { ThemeMenuComponent } from './theme-menu.component';

describe('ThemeMenuComponent', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    localStorage.clear();
    document.documentElement.style.colorScheme = '';
    document.documentElement.classList.remove('dark');
  });

  it('changes the theme and names the current choice', async () => {
    const fixture = TestBed.createComponent(ThemeMenuComponent);
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector('button');
    expect(trigger?.getAttribute('aria-label')).toBe('Theme: System');

    trigger?.click();
    await fixture.whenStable();
    const items = [...document.querySelectorAll<HTMLElement>('[role=menuitemradio]')];
    expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
    ]);
    items[1].click();
    await fixture.whenStable();

    expect(TestBed.inject(ThemeService).preference()).toBe('dark');
    expect(trigger?.getAttribute('aria-label')).toBe('Theme: Dark');
  });
});
