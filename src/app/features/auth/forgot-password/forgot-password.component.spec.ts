import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { ForgotPasswordComponent } from './forgot-password.component';

describe('ForgotPasswordComponent', () => {
  const forgotPassword = vi.fn();
  const apiError = vi.fn();
  let page: FormPage<ForgotPasswordComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    forgotPassword.mockResolvedValue(undefined);
    page = openFormPage(ForgotPasswordComponent, { forgotPassword }, { apiError });
  });

  it('needs a valid email', async () => {
    await page.type('Email', 'rowan@');
    await page.submit();

    expect(await page.errors('Email')).toEqual([
      'Enter a valid email address, such as name@example.com.',
    ]);
    expect(forgotPassword).not.toHaveBeenCalled();
  });

  it('replaces the form with a focused confirmation that does not confirm the account', async () => {
    await page.type('Email', 'rowan@example.com');
    await page.submit();

    expect(forgotPassword).toHaveBeenCalledExactlyOnceWith({ email: 'rowan@example.com' });
    expect(page.element.querySelector('form')).toBeNull();
    expect(page.element.textContent).toContain('If there is an account for rowan@example.com');
    expect(document.activeElement).toBe(page.element.querySelector('h1'));
    expect(page.element.querySelector('a')?.getAttribute('href')).toBe('/login');
  });

  it('shows a server error on the field', async () => {
    forgotPassword.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { email: 'Enter a valid email address.' },
      }),
    );
    await page.type('Email', 'rowan@example');
    await page.submit();

    expect(await page.errors('Email')).toEqual(['Enter a valid email address.']);
  });

  it('keeps the form when the request fails', async () => {
    forgotPassword.mockRejectedValue(
      apiFailure(500, { code: 'internal-error', message: 'Broken.' }),
    );
    await page.type('Email', 'rowan@example.com');
    await page.submit();

    expect(apiError).toHaveBeenCalledTimes(1);
    expect(await page.value('Email')).toBe('rowan@example.com');
  });
});
