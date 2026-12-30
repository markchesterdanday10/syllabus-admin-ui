import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { Role, User } from './core/models';

function userWith(role: Role): User {
  return {
    id: 'u1',
    employeeId: 'E-1',
    name: 'Ana Cruz',
    email: 'ana@example.com',
    department: 'wmad',
    role,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('App', () => {
  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(
    () =>
      Promise.all([
        import('./layout/shell'),
        import('./features/auth/login/login'),
        import('./features/account/account'),
        import('./features/dashboard/dashboard'),
        import('./features/faculty/faculty.routes'),
        import('./features/faculty/faculty-detail/faculty-detail'),
        import('./features/faculty/faculty-list/faculty-list'),
        import('./features/faculty/faculty-edit/faculty-edit'),
        import('./features/school-years/school-years.routes'),
        import('./features/school-years/school-year-new/school-year-new'),
        import('./features/subjects/subjects.routes'),
        import('./features/subjects/subject-new/subject-new'),
        import('./features/syllabi/syllabi.routes'),
        import('./features/syllabi/my-files/my-files'),
        import('./features/syllabi/syllabus-edit/syllabus-edit'),
        import('./features/syllabi/syllabus-new/syllabus-new'),
      ]),
    30_000,
  );

  beforeEach(() => {
    TestBed.configureTestingModule({
      // Leaves out the messages, which have their own spec.
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
  });

  /** Opens an address as a fresh page load, answering the session check. */
  async function open(url: string, role: Role | null): Promise<string> {
    TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const navigation = router.navigateByUrl(url);
    const session = await vi.waitFor(() => http.expectOne('/api/auth/session'));
    if (role) {
      session.flush({ user: userWith(role) });
    } else {
      session.flush(
        { code: 'unauthenticated', message: 'Please log in.' },
        { status: 401, statusText: 'Unauthorized' },
      );
    }
    // Not `whenStable`: nothing answers the requests of the page that opens.
    await navigation;
    return router.url;
  }

  it.each<[string, Role | null, string]>([
    // Signed out
    ['/', null, '/login'],
    ['/dashboard', null, '/login?returnUrl=%2Fdashboard'],
    ['/subjects?page=2', null, '/login?returnUrl=%2Fsubjects%3Fpage%3D2'],
    ['/signup', null, '/signup'],
    ['/reset-password?token=t', null, '/reset-password?token=t'],
    // Home depends on the role
    ['/', 'administrator', '/dashboard'],
    ['/', 'area-chair', '/dashboard'],
    ['/', 'faculty', '/my-files'],
    // Faculty cannot open reviewer pages
    ['/dashboard', 'faculty', '/my-files'],
    ['/syllabi', 'faculty', '/my-files'],
    ['/school-years', 'faculty', '/my-files'],
    ['/subjects', 'faculty', '/my-files'],
    ['/faculty', 'faculty', '/my-files'],
    ['/account', 'faculty', '/account'],
    ['/faculty', 'area-chair', '/faculty'],
    ['/faculty/u2', 'area-chair', '/faculty/u2'],
    ['/faculty/u2', 'faculty', '/my-files'],
    // Only administrators add and edit
    ['/faculty/u2/edit', 'administrator', '/faculty/u2/edit'],
    ['/faculty/u2/edit', 'area-chair', '/dashboard'],
    ['/faculty/u2/edit', 'faculty', '/my-files'],
    ['/school-years/new', 'administrator', '/school-years/new'],
    ['/school-years/new', 'area-chair', '/dashboard'],
    ['/school-years/y1/edit', 'area-chair', '/dashboard'],
    ['/school-years/y1/edit', 'faculty', '/my-files'],
    ['/subjects/new', 'administrator', '/subjects/new'],
    ['/subjects/new', 'area-chair', '/dashboard'],
    ['/subjects/s1/edit', 'area-chair', '/dashboard'],
    ['/subjects/s1/edit', 'faculty', '/my-files'],
    // Everyone adds from My files, only administrators from Syllabi
    ['/my-files/new', 'faculty', '/my-files/new'],
    ['/my-files/x1/edit', 'faculty', '/my-files/x1/edit'],
    ['/syllabi/new', 'administrator', '/syllabi/new'],
    ['/syllabi/new', 'area-chair', '/dashboard'],
    ['/syllabi/x1', 'faculty', '/my-files'],
    // Not limited to administrators, because a chair can be the author
    ['/syllabi/x1/edit', 'area-chair', '/syllabi/x1/edit'],
    // Already signed in
    ['/login', 'administrator', '/dashboard'],
    ['/signup', 'faculty', '/my-files'],
  ])('opening %s as %s ends at %s', async (url, role, expected) => {
    expect(await open(url, role)).toBe(expected);
  });

  it('shows the not-found page for an unknown address', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/no-such-page');
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toBe(
      'Page not found',
    );
    expect(document.title).toBe('Page not found | CICT Syllabus Admin');
  });

  it('uses the self-hosted icon font by default', () => {
    expect(TestBed.inject(MatIconRegistry).getDefaultFontSetClass()).toContain(
      'material-symbols-outlined',
    );
  });
});
