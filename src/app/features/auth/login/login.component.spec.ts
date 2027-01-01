import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Role, User } from '../../../core/models';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  const login = vi.fn();
  const apiError = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    login.mockResolvedValue(userWith('administrator'));
  });

  function userWith(role: Role): User {
    return {
      id: '1',
      employeeId: 'EMP-1',
      name: 'Rowan Ellery',
      email: 'rowan@example.com',
      department: 'wmad',
      role,
      createdAt: '2026-01-01T00:00:00Z',
    };
  }

  function openLogin(inputs: Record<string, unknown> = {}): FormPage<LoginComponent> {
    return openFormPage(LoginComponent, { login }, { apiError }, inputs);
  }

  async function logIn(page: FormPage<LoginComponent>): Promise<void> {
    await page.type('Email', 'rowan@example.com');
    await page.type('Password', 'secret');
    await page.submit();
  }

  const alertText = (page: FormPage<LoginComponent>) =>
    page.element.querySelector('[role=alert]')?.textContent.trim();

  it('shows no errors before a field is touched', async () => {
    const page = openLogin();

    expect(await page.errors('Email')).toEqual([]);
    await page.leave('Email');
    expect(await page.errors('Email')).toEqual(['Enter your email address.']);
    expect(await page.errors('Password')).toEqual([]);
  });

  it('shows every error on submit and focuses the first invalid field', async () => {
    const page = openLogin();
    await page.type('Email', 'rowan');

    await page.submit();

    expect(await page.errors('Email')).toEqual([
      'Enter a valid email address, such as name@example.com.',
    ]);
    expect(await page.errors('Password')).toEqual(['Enter your password.']);
    expect(await page.isFocused('Email')).toBe(true);
    expect(login).not.toHaveBeenCalled();
  });

  it.each([
    ['administrator', '/dashboard'],
    ['area-chair', '/dashboard'],
    ['faculty', '/my-files'],
  ] as const)('sends %s to %s', async (role, url) => {
    login.mockResolvedValue(userWith(role));

    await logIn(openLogin());

    expect(login).toHaveBeenCalledExactlyOnceWith({
      email: 'rowan@example.com',
      password: 'secret',
    });
    expect(TestBed.inject(Router).url).toBe(url);
  });

  it('goes back to the page that asked for a login', async () => {
    await logIn(openLogin({ returnUrl: '/syllabi?page=2' }));

    expect(TestBed.inject(Router).url).toBe('/syllabi?page=2');
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example'])(
    'ignores the unsafe return address %s',
    async (returnUrl) => {
      await logIn(openLogin({ returnUrl }));

      expect(TestBed.inject(Router).url).toBe('/dashboard');
    },
  );

  it('explains wrong credentials in the form until a field is edited', async () => {
    login.mockRejectedValue(
      apiFailure(401, { code: 'invalid-credentials', message: 'Incorrect email or password.' }),
    );
    const page = openLogin();

    await logIn(page);

    expect(alertText(page)).toBe('Incorrect email or password.');
    expect(await page.value('Email')).toBe('rowan@example.com');
    expect(apiError).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');

    await page.type('Password', 'another');
    expect(alertText(page)).toBe('');
  });

  it('explains in the form that there were too many attempts', async () => {
    const message = 'Too many attempts. Try again in 15 minutes.';
    login.mockRejectedValue(apiFailure(429, { code: 'too-many-requests', message }));
    const page = openLogin();

    await logIn(page);

    expect(alertText(page)).toBe(message);
    expect(apiError).not.toHaveBeenCalled();
  });

  it('allows another attempt after wrong credentials', async () => {
    login.mockRejectedValueOnce(
      apiFailure(401, { code: 'invalid-credentials', message: 'Incorrect email or password.' }),
    );
    const page = openLogin();
    await logIn(page);

    await page.submit();

    expect(login).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('reports other errors as a notification', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'Broken.' });
    login.mockRejectedValue(failure);
    const page = openLogin();

    await logIn(page);

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(alertText(page)).toBe('');
  });

  it('shows progress and ignores a second submit while the first is running', async () => {
    let finish: (user: User) => void = () => undefined;
    login.mockReturnValue(new Promise<User>((resolve) => (finish = resolve)));
    const page = openLogin();
    await logIn(page);

    expect(page.submitButton.getAttribute('aria-disabled')).toBe('true');
    expect(page.submitButton.querySelector('[aria-label="Please wait"]')).not.toBeNull();

    await page.submit();
    expect(login).toHaveBeenCalledTimes(1);

    finish(userWith('faculty'));
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/my-files'));
    await page.settle();
    expect(page.submitButton.getAttribute('aria-disabled')).toBeNull();
  });
});
