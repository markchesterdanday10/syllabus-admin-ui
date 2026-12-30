import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { submitForm } from '../../../shared/forms/submit-form';
import { PasswordField } from '../../../shared/password-field/password-field';
import { AccountService } from '../account.service';

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [FormField, HlmButton, PasswordField],
  selector: 'app-delete-account',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">Delete account</h2>
    <p>Your syllabi and comments are kept. You will not be able to log in again.</p>
    <form class="mt-4 flex flex-col gap-4" novalidate (submit)="submit($event)">
      <!-- Tells password managers whose password this is. -->
      <input hidden readonly autocomplete="username" [value]="email()" />

      <app-password-field
        label="Password to delete account"
        autocomplete="current-password"
        [formField]="form.currentPassword"
      />

      <!-- The dialog shows the progress. -->
      <button hlmBtn class="self-start" variant="outline" type="submit">Delete account</button>
    </form>
  `,
})
export class DeleteAccount {
  private readonly account = inject(AccountService);
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  /** Of the signed-in user. */
  readonly email = input.required<string>();

  private readonly model = signal({ currentPassword: '' });
  protected readonly form = form(
    this.model,
    (path) => required(path.currentPassword, { message: 'Enter your current password.' }),
    { name: 'delete-account' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      () => this.confirmAndDelete(),
      (error) => this.notify.apiError(error),
    );
  }

  private async confirmAndDelete(): Promise<void> {
    let deletion: Promise<void> | undefined;
    const confirmed = await this.confirm.open({
      title: 'Delete your account?',
      message:
        'Your account will be deleted and you will be logged out. Your syllabi and comments are ' +
        'kept. This cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
      // Never fails, because the dialog would report a wrong password away from its field.
      action: () => {
        deletion = this.account.delete(this.model());
        return Promise.allSettled([deletion]);
      },
    });
    if (confirmed) {
      await deletion;
      this.notify.success('Account deleted.');
      await this.router.navigateByUrl('/login');
    }
  }
}
