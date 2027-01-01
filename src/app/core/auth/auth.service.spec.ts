import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { REQUEST, TransferState } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { User } from '../models';
import { NotifyService } from '../notify/notify.service';
import { AuthService } from './auth.service';
import { SESSION_STATE } from './auth.service.constant';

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

  describe('when the server renders the page', () => {
    /** What the server hands to the browser. Undefined when it has no answer. */
    async function handedOver(
      cookie: string,
      answer?: (http: HttpTestingController) => void,
    ): Promise<User | null | undefined> {
      TestBed.overrideProvider(REQUEST, { useValue: { headers: new Map([['cookie', cookie]]) } });
      const load = TestBed.inject(AuthService).loadSession();
      answer?.(TestBed.inject(HttpTestingController));
      await load;
      return TestBed.inject(TransferState).get(SESSION_STATE, undefined as never);
    }

    beforeEach(() => {
      TestBed.resetTestingModule().configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          { provide: NotifyService, useValue: notify },
        ],
      });
    });

    // The outer check looks at a controller that is gone by now.
    afterEach(() => TestBed.inject(HttpTestingController).verify());

    it('hands over the user', async () => {
      const state = await handedOver('sid=s1', (http) =>
        http.expectOne('/api/auth/session').flush({ user }),
      );
      expect(state).toEqual(user);
    });

    it('hands over that nobody is signed in, without asking when there is no session', async () => {
      expect(await handedOver('theme=dark')).toBeNull();
    });

    it('hands over that the session has ended', async () => {
      const state = await handedOver('sid=old', (http) =>
        http
          .expectOne('/api/auth/session')
          .flush(unauthenticated, { status: 401, statusText: 'Unauthorized' }),
      );
      expect(state).toBeNull();
    });

    it('leaves it to the browser when the API does not answer', async () => {
      const state = await handedOver('sid=s1', (http) =>
        http.expectOne('/api/auth/session').error(new ProgressEvent('error')),
      );
      expect(state).toBeUndefined();
    });
  });

  it.each([user, null])('takes over what the server found, once: %o', async (found) => {
    const state = TestBed.inject(TransferState);
    state.set(SESSION_STATE, found);
    await auth.loadSession();

    expect(auth.user()).toEqual(found);
    expect(state.hasKey(SESSION_STATE)).toBe(false);
  });
});
