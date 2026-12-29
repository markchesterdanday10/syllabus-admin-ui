import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { NotifyService } from '../../../core/notify/notify.service';
import {
  MIN_PASSWORD_LENGTH,
  newPassword,
  passwordConfirmation,
} from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { PasswordField } from '../../../shared/password-field/password-field';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

@Component({
  imports: [FormField, PasswordField, SubmitButton],
  selector: 'app-password-form',
  styleUrl: '../account-section.scss',
  template: `
    <h2>Password</h2>
    <form novalidate (submit)="submit($event)">
      <!-- Tells password managers which saved password to update. -->
      <input hidden readonly autocomplete="username" [value]="email()" />

      <app-password-field
        label="Current password"
        autocomplete="current-password"
        [formField]="form.currentPassword"
      />

      <app-password-field
        label="New password"
        autocomplete="new-password"
        [hint]="passwordHint"
        [formField]="form.newPassword"
      />

      <app-password-field
        label="Confirm new password"
        autocomplete="new-password"
        [formField]="form.confirmPassword"
      />

      <app-submit-button [pending]="form().submitting()">Change password</app-submit-button>
    </form>
  `,
})
export class PasswordForm {
  private readonly account = inject(AccountService);
  private readonly notify = inject(NotifyService);

  /** Of the signed-in user. */
  readonly email = input.required<string>();

  protected readonly passwordHint = `At least ${MIN_PASSWORD_LENGTH} characters`;

  private readonly model = signal(EMPTY);
  protected readonly form = form(
    this.model,
    (path) => {
      required(path.currentPassword, { message: 'Enter your current password.' });
      newPassword(path.newPassword);
      passwordConfirmation(path.confirmPassword, path.newPassword);
      // Text typed while saving would be lost when the form is emptied.
      readonly(path, ({ state }) => state.submitting());
    },
    { name: 'change-password' },
  );

  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    await submitAndEmpty(
      event,
      this.form,
      async () => {
        const { currentPassword, newPassword } = this.model();
        await this.account.changePassword({ currentPassword, newPassword });
        this.notify.success('Password changed.');
      },
      (error) => this.notify.apiError(error),
      () => this.form().reset(EMPTY),
    );
  }
}
