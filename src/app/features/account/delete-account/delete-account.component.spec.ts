import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormPage, apiFailure } from '../../../shared/forms/testing';
import { findDialog, openDialog, press, textOf } from '../../../shared/testing';
import { AccountService } from '../account.service';
import { DeleteAccountComponent } from './delete-account.component';

@Component({ selector: 'app-any-page', template: '' })
class AnyPage {}

const PASSWORD = 'Password to delete account';

describe('DeleteAccountComponent', () => {
  const deleteAccount = vi.fn();
  const apiError = vi.fn();
  const success = vi.fn();
  let page: FormPage<DeleteAccountComponent>;

  // The first load can outlast a test's own waiting time on a busy machine.
  beforeAll(() => import('../../../shared/confirm-dialog/confirm-dialog.component'), 30_000);

  beforeEach(() => {
    vi.resetAllMocks();
    deleteAccount.mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: AnyPage }]),
        { provide: AccountService, useValue: { delete: deleteAccount } },
        { provide: NotifyService, useValue: { apiError, success } },
      ],
    });
    const fixture = TestBed.createComponent(DeleteAccountComponent);
    fixture.componentRef.setInput('email', 'juan@example.com');
    page = new FormPage(fixture);
  });

  /** Submits the password and waits for the lazily loaded dialog. */
  async function submitPassword(): Promise<HTMLElement> {
    await page.type(PASSWORD, 'password123');
    page.submitButton.click();
    return vi.waitFor(openDialog);
  }

  async function answer(text: string): Promise<void> {
    press(openDialog(), text);
    await vi.waitFor(() => expect(findDialog()).toBeNull());
    await page.settle();
  }

  it('asks for the password before anything else', async () => {
    await page.submit();

    expect(await page.errors(PASSWORD)).toEqual(['Enter your current password.']);
    expect(await page.isFocused(PASSWORD)).toBe(true);
    expect(findDialog()).toBeNull();
  });

  it('deletes the account after confirming and opens the login page', async () => {
    const dialog = await submitPassword();
    expect(dialog.querySelector('h2')?.textContent).toBe('Delete your account?');
    expect(textOf(dialog)).toContain('Your syllabi and comments are kept.');
    expect(textOf(dialog)).toContain('This cannot be undone.');
    expect(deleteAccount).not.toHaveBeenCalled();

    await answer('Delete');

    expect(deleteAccount).toHaveBeenCalledExactlyOnceWith({ currentPassword: 'password123' });
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/login'));
    expect(success).toHaveBeenCalledExactlyOnceWith('Account deleted.');
    expect(apiError).not.toHaveBeenCalled();
  });

  it('does nothing when cancelled, and can be tried again', async () => {
    await submitPassword();
    await answer('Cancel');

    expect(deleteAccount).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');

    await submitPassword();
    await answer('Delete');
    expect(deleteAccount).toHaveBeenCalledOnce();
  });

  it('shows a wrong password on its field only', async () => {
    deleteAccount.mockRejectedValue(
      apiFailure(422, {
        code: 'validation-failed',
        message: 'Some values are not valid.',
        fieldErrors: { currentPassword: 'This password is not correct.' },
      }),
    );
    await submitPassword();
    await answer('Delete');

    await vi.waitFor(async () =>
      expect(await page.errors(PASSWORD)).toEqual(['This password is not correct.']),
    );
    expect(await page.isFocused(PASSWORD)).toBe(true);
    expect(apiError).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('reports why the last administrator cannot delete their account', async () => {
    const failure = apiFailure(409, {
      code: 'conflict',
      message: 'The last administrator cannot delete their account.',
    });
    deleteAccount.mockRejectedValue(failure);
    await submitPassword();
    await answer('Delete');

    await vi.waitFor(() => expect(apiError).toHaveBeenCalledExactlyOnceWith(failure));
    expect(success).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
