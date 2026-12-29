import { TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { ThemeService } from './core/theme/theme.service';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.style.colorScheme = '';
  });

  async function openPage(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the home page', async () => {
    const page = await openPage('/');

    expect(page.querySelector('h1')?.textContent).toBe('CICT Syllabus Admin');
    expect(document.title).toBe('Home | CICT Syllabus Admin');
  });

  it('shows the not-found page for an unknown address', async () => {
    const page = await openPage('/no-such-page');

    expect(page.querySelector('h1')?.textContent).toBe('Page not found');
    expect(document.title).toBe('Page not found | CICT Syllabus Admin');
  });

  it('changes the theme from the home page', async () => {
    const page = await openPage('/');
    const dark = [...page.querySelectorAll('button')].find((button) =>
      button.textContent.includes('Dark'),
    );

    dark?.click();

    expect(TestBed.inject(ThemeService).preference()).toBe('dark');
  });

  it('uses the self-hosted icon font by default', () => {
    expect(TestBed.inject(MatIconRegistry).getDefaultFontSetClass()).toContain(
      'material-symbols-outlined',
    );
  });
});
