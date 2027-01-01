import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button/submit-button';
import { PasswordField } from '../../../shared/password-field/password-field';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';

const EMPTY = { email: '', currentPassword: '' };

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [FormField, HlmFieldImports, HlmInput, PasswordField, SubmitButton],
  selector: 'app-email-form',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">Email</h2>
    <p class="wrap-anywhere">You log in with {{ currentEmail() }}.</p>
    <form class="mt-4 flex flex-col gap-4" novalidate (submit)="submit($event)">
      <!-- Tells password managers whose password this is, so they leave the new email alone. -->
      <input hidden readonly autocomplete="username" [value]="currentEmail()" />

      <div hlmField>
        <label hlmFieldLabel for="change-email-email">New email</label>
        <input
          hlmInput
          id="change-email-email"
          type="email"
          autocomplete="email"
          [formField]="form.email"
        />
        <hlm-field-error>{{ form.email().errors()[0]?.message }}</hlm-field-error>
      </div>

      <!-- Not "Current password": every field name on the page is different, for voice control. -->
      <app-password-field
        label="Password to change email"
        autocomplete="current-password"
        [formField]="form.currentPassword"
      />

      <app-submit-button class="self-start" [pending]="form().submitting()">
        Change email
      </app-submit-button>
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
