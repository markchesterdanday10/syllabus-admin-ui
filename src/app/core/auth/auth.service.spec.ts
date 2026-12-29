import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { User } from '../models';
import { NotifyService } from '../notify/notify.service';
import { AuthService } from './auth.service';

const user: User = {
  id: 'u1',
  employeeId: 'E-1',
  name: 'Ana Cruz',
  email: 'ana@example.com',
  department: 'wmad',
  role: 'faculty',
  createdAt: '2026-01-01T00:00:00.000Z',
};
const unauthenticated = { code: 'unauthenticated', message: 'Please log in.' };
const credentials = { email: user.email, password: 'password123' };

describe('AuthService', () => {
  const notify = { apiError: vi.fn() };
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    notify.apiError.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NotifyService, useValue: notify },
      ],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function logIn(): Promise<void> {
    const login = auth.login(credentials);
    http.expectOne('/api/auth/login').flush({ user });
    await login;
  }

  it('loads the session once for several callers', async () => {
    const loads = [auth.loadSession(), auth.loadSession()];
    http.expectOne('/api/auth/session').flush({ user });
    await Promise.all(loads);
    await auth.loadSession();

    expect(auth.user()).toEqual(user);
  });

  it('treats 401 as signed out, without an error message', async () => {
    const load = auth.loadSession();
    http
      .expectOne('/api/auth/session')
      .flush(unauthenticated, { status: 401, statusText: 'Unauthorized' });
    await load;

    expect(auth.user()).toBeNull();
    expect(notify.apiError).not.toHaveBeenCalled();
  });

  it('reports an unreachable server and asks again next time', async () => {
    const load = auth.loadSession();
    http.expectOne('/api/auth/session').error(new ProgressEvent('error'));
    await load;
    expect(notify.apiError).toHaveBeenCalledOnce();

    const retry = auth.loadSession();
    http.expectOne('/api/auth/session').flush({ user });
    await retry;
    expect(auth.user()).toEqual(user);
  });

  it('keeps the user after login and forgets them after logout', async () => {
    await logIn();
    expect(auth.user()).toEqual(user);

    const logout = auth.logout();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await logout;
    expect(auth.user()).toBeNull();
  });

  it('shows changes to the signed-in user only', async () => {
    const renamed = { ...user, name: 'Ana Reyes' };
    auth.updateUser(renamed);
    expect(auth.user()).toBeNull();

    await logIn();
    auth.updateUser({ ...renamed, id: 'u2' });
    expect(auth.user()).toEqual(user);

    auth.updateUser(renamed);
    expect(auth.user()).toEqual(renamed);
  });

  it('counts an already ended session as logged out', async () => {
    await logIn();
    const logout = auth.logout();
    http
      .expectOne('/api/auth/logout')
      .flush(unauthenticated, { status: 401, statusText: 'Unauthorized' });
    await logout;

    expect(auth.user()).toBeNull();
  });

  it('stays signed in when logout fails, because the cookie is still valid', async () => {
    await logIn();
    const logout = auth.logout();
    http.expectOne('/api/auth/logout').error(new ProgressEvent('error'));

    await expect(logout).rejects.toBeTruthy();
    expect(auth.user()).toEqual(user);
  });
});
