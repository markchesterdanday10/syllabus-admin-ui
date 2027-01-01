import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { AuthService } from '../../../core/auth/auth.service';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';

@Component({
  imports: [FormField, HlmFieldImports, HlmInput, RouterLink, SubmitButton],
  selector: 'app-forgot-password',
  template: `
    @if (sent()) {
      <!-- No outline, because it is only focused to announce the page. -->
      <h1 #confirmation class="text-xl font-semibold tracking-tight outline-none" tabindex="-1">
        Check your email
      </h1>
      <p class="text-muted-foreground mt-1 wrap-anywhere">
        If there is an account for {{ form.email().value() }}, we sent it a link to set a new
        password.
      </p>
    } @else {
      <h1 class="text-xl font-semibold tracking-tight">Forgot your password?</h1>
      <p class="text-muted-foreground mt-1">
        Enter your email and we will send you a link to set a new one.
      </p>

      <form class="mt-6 flex flex-col gap-4" novalidate (submit)="submit($event)">
        <div hlmField>
          <label hlmFieldLabel for="email">Email</label>
          <input hlmInput id="email" type="email" autocomplete="email" [formField]="form.email" />
          <hlm-field-error>{{ form.email().errors()[0]?.message }}</hlm-field-error>
        </div>

        <app-submit-button [pending]="form().submitting()">Send link</app-submit-button>
      </form>
    }

    <p class="mt-6"><a routerLink="/login">Back to log in</a></p>
  `,
})
export class ForgotPassword {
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
