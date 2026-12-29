import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth/auth.service';
import { testUser } from '../../layout/test-user';
import { AccountService } from './account.service';

describe('AccountService', () => {
  const auth = { clearSession: vi.fn(), updateUser: vi.fn() };
  let account: AccountService;
  let http: HttpTestingController;

  beforeEach(() => {
    auth.clearSession.mockReset();
    auth.updateUser.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    account = TestBed.inject(AccountService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  /** Answers the one expected request and returns what was sent with it. */
  function answer(method: string, url: string, body: object | null): unknown {
    const call = http.expectOne({ method, url });
    call.flush(body);
    return call.request.body;
  }

  it('updates the profile and shows it in the app', async () => {
    const saved = testUser({ name: 'Juan Reyes' });
    const update = account.updateProfile({ name: 'Juan Reyes' });

    expect(answer('PATCH', '/api/account', saved)).toEqual({ name: 'Juan Reyes' });
    await update;
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith(saved);
  });

  it('changes the email and shows it in the app', async () => {
    const saved = testUser({ email: 'new@example.com' });
    const request = { email: 'new@example.com', currentPassword: 'password123' };
    const change = account.changeEmail(request);

    expect(answer('PUT', '/api/account/email', saved)).toEqual(request);
    await change;
    expect(auth.updateUser).toHaveBeenCalledExactlyOnceWith(saved);
  });

  it('changes the password', async () => {
    const request = { currentPassword: 'password123', newPassword: 'password456' };
    const change = account.changePassword(request);

    expect(answer('PUT', '/api/account/password', null)).toEqual(request);
    await expect(change).resolves.toBeUndefined();
  });

  it('deletes the account and forgets the user', async () => {
    const deletion = account.delete({ currentPassword: 'password123' });

    expect(answer('DELETE', '/api/account', null)).toEqual({ currentPassword: 'password123' });
    await deletion;
    expect(auth.clearSession).toHaveBeenCalledOnce();
  });

  it('stays signed in when the account could not be deleted', async () => {
    const deletion = account.delete({ currentPassword: 'wrong' });
    http
      .expectOne('/api/account')
      .flush(
        { code: 'validation-failed', message: 'Some values are not valid.' },
        { status: 422, statusText: 'Unprocessable Content' },
      );

    await expect(deletion).rejects.toBeTruthy();
    expect(auth.clearSession).not.toHaveBeenCalled();
  });
});
