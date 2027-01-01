import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly, required } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { PasswordFieldComponent } from '../../../shared/password-field/password-field.component';
import { AccountService } from '../account.service';
import { submitAndEmpty } from '../submit-and-empty';
import { EMPTY } from './email-form.constant';

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [FormField, HlmFieldImports, HlmInput, PasswordFieldComponent, SubmitButtonComponent],
  selector: 'app-email-form',
  templateUrl: './email-form.component.html',
})
export class EmailFormComponent {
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
