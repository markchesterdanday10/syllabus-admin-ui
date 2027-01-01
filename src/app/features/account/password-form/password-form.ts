import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { NotifyService } from '../../../core/notify/notify.service';
import { MIN_PASSWORD_LENGTH } from '../../../shared/constant/password.constant';
import { newPassword, passwordConfirmation } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button/submit-button';
import { PasswordField } from '../../../shared/password-field/password-field';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [FormField, PasswordField, SubmitButton],
  selector: 'app-password-form',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">Password</h2>
    <form class="mt-4 flex flex-col gap-4" novalidate (submit)="submit($event)">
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

      <app-submit-button class="self-start" [pending]="form().submitting()">
        Change password
      </app-submit-button>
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
