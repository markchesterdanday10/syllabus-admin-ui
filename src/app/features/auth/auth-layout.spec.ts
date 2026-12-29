import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  it('shows the app name, a decorative logo and the theme menu around the page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(AuthLayout);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('main')?.textContent).toContain('CICT Syllabus Admin');
    expect(element.querySelector('main router-outlet')).not.toBeNull();
    expect(element.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(element.querySelector('header app-theme-menu')).not.toBeNull();
  });
});
