import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { homePath } from '../../../core/auth/access';
import { AuthService } from '../../../core/auth/auth.service';
import { safeReturnUrl } from '../../../core/auth/return-url';
import { toApiError } from '../../../core/http/api-error';
import { LoginRequest } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredEmail } from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { submitForm } from '../../../shared/forms/submit-form';
import { PasswordFieldComponent } from '../../../shared/password-field/password-field.component';

@Component({
  imports: [
    FormField,
    HlmFieldImports,
    HlmInput,
    PasswordFieldComponent,
    RouterLink,
    SubmitButtonComponent,
  ],
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  /** From the query string: the page that sent the user here. */
  readonly returnUrl = input<string>();

  private readonly model = signal<LoginRequest>({ email: '', password: '' });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredEmail(path.email);
      required(path.password, { message: 'Enter your password.' });
    },
    { name: 'login' },
  );

  /** Why the last attempt was refused. Cleared by editing either field. */
  protected readonly failure = linkedSignal<LoginRequest, string | null>({
    source: this.model,
    computation: () => null,
  });

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        this.failure.set(null);
        const user = await this.auth.login(this.model());
        await this.router.navigateByUrl(safeReturnUrl(this.returnUrl()) ?? homePath(user.role));
      },
      (error) => {
        const { code, message } = toApiError(error);
        if (code === 'invalid-credentials' || code === 'too-many-requests') {
          this.failure.set(message);
        } else {
          this.notify.apiError(error);
        }
      },
    );
  }
}
