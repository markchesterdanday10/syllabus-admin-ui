import { Component, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { homePath } from '../../../core/auth/access';
import { AuthService } from '../../../core/auth/auth.service';
import { DEPARTMENTS, DEPARTMENT_LABELS, Department } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import {
  MIN_PASSWORD_LENGTH,
  newPassword,
  passwordConfirmation,
  requiredEmail,
  requiredText,
} from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';
import { PasswordField } from '../../../shared/password-field/password-field';

@Component({
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PasswordField,
    RouterLink,
    SubmitButton,
  ],
  selector: 'app-signup',
  styleUrl: '../auth-page.scss',
  templateUrl: './signup.html',
})
export class Signup {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  protected readonly departments = DEPARTMENTS;
  protected readonly departmentLabels = DEPARTMENT_LABELS;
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
