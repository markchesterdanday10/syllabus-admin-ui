import {
  Component,
  ElementRef,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { toApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/notify/notify.service';
import {
  MIN_PASSWORD_LENGTH,
  newPassword,
  passwordConfirmation,
} from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';
import { PasswordField } from '../../../shared/password-field/password-field';

@Component({
  imports: [FormField, MatButtonModule, PasswordField, RouterLink, SubmitButton],
  selector: 'app-reset-password',
  styleUrl: '../auth-page.scss',
  template: `
    @if (usableToken()) {
      <h1>Set a new password</h1>

      <form novalidate (submit)="submit($event)">
        <app-password-field
          label="New password"
          autocomplete="new-password"
          [hint]="passwordHint"
          [formField]="form.password"
        />

        <app-password-field
          label="Confirm new password"
          autocomplete="new-password"
          [formField]="form.confirmPassword"
        />

        <app-submit-button [pending]="form().submitting()">Save password</app-submit-button>
      </form>
    } @else {
      <h1 #linkProblem tabindex="-1">This link does not work</h1>
      <p>The password reset link is incomplete or has expired. Request a new one to continue.</p>
      <p class="action">
        <a matButton="filled" routerLink="/forgot-password">Request a new link</a>
      </p>
    }

    <p><a routerLink="/login">Back to log in</a></p>
  `,
})
export class ResetPassword {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  /** From the query string of the link in the email. */
  readonly token = input<string>();

  /** Emptied when the server refuses the token. */
  protected readonly usableToken = linkedSignal(() => this.token() ?? '');
  protected readonly passwordHint = `At least ${MIN_PASSWORD_LENGTH} characters`;

  private readonly model = signal({ password: '', confirmPassword: '' });
  protected readonly form = form(
    this.model,
    (path) => {
      newPassword(path.password);
      passwordConfirmation(path.confirmPassword, path.password);
    },
    { name: 'reset-password' },
  );

  private readonly linkProblem = viewChild<ElementRef<HTMLElement>>('linkProblem');

  constructor() {
    // The focused button disappears with the form. Moving focus also announces the explanation.
    effect(() => this.linkProblem()?.nativeElement.focus());
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      () => this.resetPassword(),
      (error) => this.notify.apiError(error),
    );
  }

  private async resetPassword(): Promise<void> {
    try {
      await this.auth.resetPassword({
        token: this.usableToken(),
        password: this.model().password,
      });
    } catch (error) {
      // Without a working link there is no point in fixing the other fields.
      if (toApiError(error).fieldErrors?.['token']) {
        this.usableToken.set('');
        return;
      }
      throw error;
    }
    this.notify.success('Your password was changed. Log in with the new one.');
    await this.router.navigateByUrl('/login');
  }
}
