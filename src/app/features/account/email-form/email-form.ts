import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { PasswordField } from '../../../shared/password-field/password-field';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';

const EMPTY = { email: '', currentPassword: '' };

@Component({
  imports: [FormField, MatFormFieldModule, MatInputModule, PasswordField, SubmitButton],
  selector: 'app-email-form',
  styleUrl: '../account-section.scss',
  template: `
    <h2>Email</h2>
    <p>You log in with {{ currentEmail() }}.</p>
    <form novalidate (submit)="submit($event)">
      <!-- Tells password managers whose password this is, so they leave the new email alone. -->
      <input hidden readonly autocomplete="username" [value]="currentEmail()" />

      <mat-form-field>
        <mat-label>New email</mat-label>
        <input matInput type="email" autocomplete="email" [formField]="form.email" />
        <mat-error>{{ form.email().errors()[0]?.message }}</mat-error>
      </mat-form-field>

      <!-- Not "Current password": every field name on the page is different, for voice control. -->
      <app-password-field
        label="Password to change email"
        autocomplete="current-password"
        [formField]="form.currentPassword"
      />

      <app-submit-button [pending]="form().submitting()">Change email</app-submit-button>
    </form>
  `,
})
export class EmailForm {
  private readonly account = inject(AccountService);
  private readonly notify = inject(NotifyService);

  readonly currentEmail = input.required<string>();

  private readonly model = signal(EMPTY);
  protected readonly form = form(
    this.model,
    (path) => {
      requiredEmail(path.email);
      required(path.currentPassword, { message: 'Enter your current password.' });
      // Text typed while saving would be lost when the form is emptied.
      readonly(path, ({ state }) => state.submitting());
    },
    { name: 'change-email' },
  );

  protected async submit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    await submitAndEmpty(
      event,
      this.form,
      async () => {
        await this.account.changeEmail(this.model());
        this.notify.success('Email changed.');
      },
      (error) => this.notify.apiError(error),
      () => this.form().reset(EMPTY),
    );
  }
}
