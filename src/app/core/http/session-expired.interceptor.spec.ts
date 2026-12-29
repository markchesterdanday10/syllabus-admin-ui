import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { NotifyService } from '../notify/notify.service';
import { sessionExpiredInterceptor } from './session-expired.interceptor';

describe('sessionExpiredInterceptor', () => {
  const signedIn = signal(true);
  const auth = { user: signedIn, clearSession: () => signedIn.set(false) };
  const notify = { error: vi.fn() };
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    signedIn.set(true);
    notify.error.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([sessionExpiredInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: NotifyService, useValue: notify },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'url', 'get').mockReturnValue('/subjects?page=2');
    navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  /** Sends the requests together, then fails them all the same way. Returns how many threw. */
  function fail(paths: string[], status: number, code: string): number {
    let failures = 0;
    for (const path of paths) {
      TestBed.inject(HttpClient)
        .get(path)
        .subscribe({ error: () => failures++ });
    }
    for (const path of paths) {
      http.expectOne(path).flush({ code, message: 'No.' }, { status, statusText: 'Error' });
    }
    return failures;
  }

  it('returns to login once, even when several requests fail together', () => {
    const failures = fail(['/api/a', '/api/b'], 401, 'unauthenticated');

    expect(failures).toBe(2);
    expect(notify.error).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledOnce();
    expect(String(navigate.mock.calls[0][0])).toBe('/login?returnUrl=%2Fsubjects%3Fpage%3D2');
  });

  it.each([
    [401, 'invalid-credentials'],
    [403, 'forbidden'],
  ])('leaves the session alone on %i %s', (status, code) => {
    fail(['/api/a'], status, code);

    expect(signedIn()).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does nothing when nobody was signed in', () => {
    signedIn.set(false);
    fail(['/api/a'], 401, 'unauthenticated');

    expect(navigate).not.toHaveBeenCalled();
  });
});
