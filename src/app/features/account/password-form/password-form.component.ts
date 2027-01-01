import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { NotifyService } from '../../../core/notify/notify.service';
import { MIN_PASSWORD_LENGTH } from '../../../shared/constant/password.constant';
import { newPassword, passwordConfirmation } from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { PasswordFieldComponent } from '../../../shared/password-field/password-field.component';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';
import { EMPTY } from './password-form.constant';

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [FormField, PasswordFieldComponent, SubmitButtonComponent],
  selector: 'app-password-form',
  templateUrl: './password-form.component.html',
})
export class PasswordFormComponent {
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
