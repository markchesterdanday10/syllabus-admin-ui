import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { ResetPasswordComponent } from './reset-password.component';

describe('ResetPasswordComponent', () => {
  const resetPassword = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();
    resetPassword.mockResolvedValue(undefined);
  });

  function openReset(token?: string): FormPage<ResetPasswordComponent> {
    return openFormPage(
      ResetPasswordComponent,
      { resetPassword },
      { apiError, success },
      { token },
    );
  }

  async function savePassword(page: FormPage<ResetPasswordComponent>): Promise<void> {
    await page.type('New password', 'correct-horse');
    await page.type('Confirm new password', 'correct-horse');
    await page.submit();
  }

  function expectLinkProblem(page: FormPage<ResetPasswordComponent>): void {
    expect(page.element.querySelector('form')).toBeNull();
    expect(page.element.querySelector('h1')?.textContent.trim()).toBe('This link does not work');
    expect(page.element.querySelector('a[href="/forgot-password"]')).not.toBeNull();
  }

  it.each([undefined, ''])('explains a missing token (%j)', async (token) => {
    const page = openReset(token);
    await page.settle();

    expectLinkProblem(page);
  });

  it('checks the new password and its confirmation', async () => {
    const page = openReset('abc');
    await page.type('New password', 'short');
    await page.type('Confirm new password', 'shorter');
    await page.submit();

    expect(await page.errors('New password')).toEqual(['Use at least 8 characters.']);
    expect(await page.errors('Confirm new password')).toEqual(['The passwords do not match.']);
    expect(await page.isFocused('New password')).toBe(true);
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('saves the password and goes to login', async () => {
    await savePassword(openReset('abc'));

    expect(resetPassword).toHaveBeenCalledExactlyOnceWith({
      token: 'abc',
      password: 'correct-horse',
    });
    expect(success).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('explains a token that the server refuses', async () => {
    resetPassword.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { token: 'This reset link is not valid or has expired.' },
      }),
    );
    const page = openReset('expired');

    await savePassword(page);

    expectLinkProblem(page);
    expect(document.activeElement).toBe(page.element.querySelector('h1'));
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('shows a server error on the password', async () => {
    resetPassword.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { password: 'This password is too common.' },
      }),
    );
    const page = openReset('abc');

    await savePassword(page);

    expect(await page.errors('New password')).toEqual(['This password is too common.']);
    expect(await page.isFocused('New password')).toBe(true);
  });
});
