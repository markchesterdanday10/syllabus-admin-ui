import { TestBed } from '@angular/core/testing';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { AccountService } from '../account.service';
import { PasswordFormComponent } from './password-form.component';

const LABELS = ['Current password', 'New password', 'Confirm new password'];

describe('PasswordFormComponent', () => {
  const changePassword = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<PasswordFormComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    changePassword.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [{ provide: AccountService, useValue: { changePassword } }],
    });
    page = openFormPage(
      PasswordFormComponent,
      {},
      { apiError, success },
      { email: 'juan@example.com' },
    );
  });

  async function fillIn(): Promise<void> {
    await page.type('Current password', 'password123');
    await page.type('New password', 'correct-horse');
    await page.type('Confirm new password', 'correct-horse');
  }

  const values = () => Promise.all(LABELS.map((label) => page.value(label)));

  it('tells password managers what each field is', async () => {
    await page.settle();
    const inputs = [...page.element.querySelectorAll('input')];

    expect(inputs.map(({ autocomplete }) => autocomplete)).toEqual([
      'username',
      'current-password',
      'new-password',
      'new-password',
    ]);
    expect(inputs[0].value).toBe('juan@example.com');
    expect(inputs[0].hidden).toBe(true);
  });

  it('changes the password and empties the form without showing errors', async () => {
    await fillIn();
    page.element.querySelector<HTMLInputElement>('app-password-field:last-of-type input')?.focus();
    await page.submit();

    expect(changePassword).toHaveBeenCalledExactlyOnceWith({
      currentPassword: 'password123',
      newPassword: 'correct-horse',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Password changed.');
    expect(await values()).toEqual(['', '', '']);
    expect(document.activeElement).toBe(page.submitButton);
    expect(page.element.querySelectorAll('[aria-invalid=true]')).toHaveLength(0);
  });

  it.each([
    ['Current password', '', 'Enter your current password.'],
    ['New password', 'x'.repeat(7), 'Use at least 8 characters.'],
    ['New password', 'x'.repeat(129), 'Use at most 128 characters.'],
    ['Confirm new password', 'different', 'The passwords do not match.'],
  ])('checks %s (%#)', async (label, text, message) => {
    await fillIn();
    await page.type(label, text);
    await page.submit();

    expect(await page.errors(label)).toEqual([message]);
    expect(await page.isFocused(label)).toBe(true);
    expect(changePassword).not.toHaveBeenCalled();
  });

  it('shows a wrong password on its field', async () => {
    changePassword.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { currentPassword: 'This password is not correct.' },
      }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors('Current password')).toEqual(['This password is not correct.']);
    expect(await page.isFocused('Current password')).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('reports any other failure and keeps what was typed', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
    changePassword.mockRejectedValue(failure);
    await fillIn();
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(await values()).toEqual(['password123', 'correct-horse', 'correct-horse']);
  });
});
