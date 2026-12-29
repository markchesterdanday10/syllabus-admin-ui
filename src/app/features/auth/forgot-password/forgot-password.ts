import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';

@Component({
  imports: [FormField, MatFormFieldModule, MatInputModule, RouterLink, SubmitButton],
  selector: 'app-forgot-password',
  styleUrl: '../auth-page.scss',
  template: `
    @if (sent()) {
      <h1 #confirmation tabindex="-1">Check your email</h1>
      <p>
        If there is an account for {{ form.email().value() }}, we sent it a link to set a new
        password.
      </p>
    } @else {
      <h1>Forgot your password?</h1>
      <p>Enter your email and we will send you a link to set a new one.</p>

      <form novalidate (submit)="submit($event)">
        <mat-form-field>
          <mat-label>Email</mat-label>
          <input matInput type="email" autocomplete="email" [formField]="form.email" />
          <mat-error>{{ form.email().errors()[0]?.message }}</mat-error>
        </mat-form-field>

        <app-submit-button [pending]="form().submitting()">Send link</app-submit-button>
      </form>
    }

    <p><a routerLink="/login">Back to log in</a></p>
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
