import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { AuthService } from '../../../core/auth/auth.service';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { submitForm } from '../../../shared/forms/submit-form';

@Component({
  imports: [FormField, HlmFieldImports, HlmInput, RouterLink, SubmitButtonComponent],
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);

  private readonly model = signal({ email: '' });
  protected readonly form = form(this.model, (path) => requiredEmail(path.email), {
    name: 'forgot-password',
  });

  protected readonly sent = signal(false);
  private readonly confirmation = viewChild<ElementRef<HTMLElement>>('confirmation');

  constructor() {
    // The focused button disappears with the form. Moving focus also announces the confirmation.
    effect(() => this.confirmation()?.nativeElement.focus());
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        await this.auth.forgotPassword(this.model());
        this.sent.set(true);
      },
      (error) => this.notify.apiError(error),
    );
  }
}
