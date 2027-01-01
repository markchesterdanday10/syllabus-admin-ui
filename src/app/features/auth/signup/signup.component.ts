import { Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { homePath } from '../../../core/auth/access';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENTS, DEPARTMENT_LABELS, Department } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { MIN_PASSWORD_LENGTH } from '../../../shared/constant/password.constant';
import {
  newPassword,
  passwordConfirmation,
  requiredEmail,
  requiredText,
} from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { submitForm } from '../../../shared/forms/submit-form';
import { PasswordFieldComponent } from '../../../shared/password-field/password-field.component';
import { SelectFieldComponent } from '../../../shared/select-field/select-field.component';

@Component({
  imports: [
    FormField,
    HlmFieldImports,
    HlmInput,
    PasswordFieldComponent,
    RouterLink,
    SelectFieldComponent,
    SubmitButtonComponent,
  ],
  selector: 'app-signup',
  templateUrl: './signup.component.html',
})
export class SignupComponent {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  protected readonly departmentOptions = DEPARTMENTS.map((value) => ({
    value,
    label: DEPARTMENT_LABELS[value],
  }));
  protected readonly passwordHint = `At least ${MIN_PASSWORD_LENGTH} characters`;

  private readonly model = signal({
    employeeId: '',
    name: '',
    email: '',
    department: '' as Department | '',
    password: '',
    confirmPassword: '',
  });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.employeeId, 'Enter your employee ID.', 40);
      requiredText(path.name, 'Enter your full name.', 120);
      requiredEmail(path.email);
      required(path.department, { message: 'Choose your department.' });
      newPassword(path.password);
      passwordConfirmation(path.confirmPassword, path.password);
    },
    { name: 'signup' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        const { employeeId, name, email, department, password } = this.model();
        if (department === '') {
          return; // Ruled out by validation. This only narrows the type.
        }
        const user = await this.auth.signup({
          employeeId: employeeId.trim(),
          name: name.trim(),
          email,
          department,
          password,
        });
        await this.router.navigateByUrl(homePath(user.role));
      },
      (error) => this.notify.apiError(error),
    );
  }
}
