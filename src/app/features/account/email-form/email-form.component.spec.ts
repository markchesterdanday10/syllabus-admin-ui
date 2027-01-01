import { TestBed } from '@angular/core/testing';
import { FormPage, apiFailure, openFormPage } from '../../../shared/forms/testing';
import { AccountService } from '../account.service';
import { EmailFormComponent } from './email-form.component';

const PASSWORD = 'Password to change email';

describe('EmailFormComponent', () => {
  const changeEmail = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<EmailFormComponent>;

  beforeEach(() => {
    vi.resetAllMocks();
    changeEmail.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [{ provide: AccountService, useValue: { changeEmail } }],
    });
    page = openFormPage(
      EmailFormComponent,
      {},
      { apiError, success },
      { currentEmail: 'juan@example.com' },
    );
  });

  async function fillIn(): Promise<void> {
    await page.type('New email', 'new@example.com');
    await page.type(PASSWORD, 'password123');
  }

  const field = (autocomplete: string) =>
    page.element.querySelector<HTMLInputElement>(`input[autocomplete="${autocomplete}"]`);

  it('shows the current email and gives it to password managers', async () => {
    await page.settle();

    expect(page.element.querySelector('p')?.textContent).toBe('You log in with juan@example.com.');
    expect(field('username')?.value).toBe('juan@example.com');
    expect(field('username')?.hidden).toBe(true);
    expect(field('email')?.value).toBe('');
    expect(field('current-password')).not.toBeNull();
  });

  it('changes the email and empties the form', async () => {
    await fillIn();
    await page.submit();

    expect(changeEmail).toHaveBeenCalledExactlyOnceWith({
      email: 'new@example.com',
      currentPassword: 'password123',
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Email changed.');
    expect(await page.value('New email')).toBe('');
    expect(await page.value(PASSWORD)).toBe('');
  });

  it('shows no error after saving with Enter, which leaves the focus in a field', async () => {
    await fillIn();
    field('current-password')?.focus();
    await page.submit();

    expect(document.activeElement).toBe(page.submitButton);
    page.submitButton.blur();
    await page.settle();
    expect(await page.errors(PASSWORD)).toEqual([]);
  });

  it('does not take the focus from another part of the page', async () => {
    const elsewhere = document.body.appendChild(document.createElement('input'));
    onTestFinished(() => elsewhere.remove());
    await fillIn();
    elsewhere.focus();
    await page.submit();

    expect(success).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(elsewhere);
  });

  it('locks the fields while saving', async () => {
    let finish!: () => void;
    changeEmail.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    await fillIn();
    await page.submit();
    expect(field('email')?.readOnly).toBe(true);
    expect(field('current-password')?.readOnly).toBe(true);

    finish();
    await vi.waitFor(() => expect(field('email')?.readOnly).toBe(false));
    expect(changeEmail).toHaveBeenCalledOnce();
  });

  it('asks for both fields', async () => {
    await page.submit();

    expect(await page.errors('New email')).toEqual(['Enter your email address.']);
    expect(await page.errors(PASSWORD)).toEqual(['Enter your current password.']);
    expect(await page.isFocused('New email')).toBe(true);
    expect(changeEmail).not.toHaveBeenCalled();
  });

  it.each([
    ['a wrong password', 422, 'validation-failed', 'currentPassword', PASSWORD],
    ['a taken email', 409, 'conflict', 'email', 'New email'],
  ] as const)('shows %s on its field and keeps the input', async (_, status, code, name, label) => {
    changeEmail.mockRejectedValue(
      apiFailure(status, { code, message: 'Refused.', fieldErrors: { [name]: 'Not this one.' } }),
    );
    await fillIn();
    await page.submit();

    expect(await page.errors(label)).toEqual(['Not this one.']);
    expect(await page.isFocused(label)).toBe(true);
    expect(await page.value('New email')).toBe('new@example.com');
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('reports any other failure', async () => {
    const failure = apiFailure(500, { code: 'internal-error', message: 'It broke.' });
    changeEmail.mockRejectedValue(failure);
    await fillIn();
    await page.submit();

    expect(apiError).toHaveBeenCalledExactlyOnceWith(failure);
    expect(await page.value('New email')).toBe('new@example.com');
  });
});
