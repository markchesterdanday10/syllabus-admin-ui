import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { homePath } from '../../../core/auth/access';
import { AuthService } from '../../../core/auth/auth.service';
import {
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  ROLES,
  ROLE_LABELS,
  UpdateUserRequest,
  User,
} from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { FormActions } from '../../../shared/forms/form-actions';
import { requiredText } from '../../../shared/forms/rules';
import { submitForm } from '../../../shared/forms/submit-form';
import { canOpenFaculty } from '../faculty-access';
import { FacultyService } from '../faculty.service';

/** Edits a person. Administrators can also open it for themselves. */
@Component({
  imports: [FormActions, FormField, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-faculty-form',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: var(--app-space-md);
      max-width: 640px;
    }
  `,
  templateUrl: './faculty-form.html',
})
export class FacultyForm {
  private readonly auth = inject(AuthService);
  private readonly faculty = inject(FacultyService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);

  readonly person = input.required<User>();

  protected readonly departments = DEPARTMENTS;
  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly roles = ROLES;
  protected readonly roleLabels = ROLE_LABELS;
  protected readonly cancelLink = computed(() => `/faculty/${this.person().id}`);

  private readonly personId = computed(() => this.person().id);
  /** Starts over for another person only, so a fresh copy of the same one keeps what was typed. */
  private readonly model = linkedSignal({
    source: this.personId,
    computation: () => toFormValue(untracked(this.person)),
  });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.employeeId, 'Enter the employee ID.', 40);
      requiredText(path.name, 'Enter the full name.', 120);
      required(path.department, { message: 'Choose the department.' });
      required(path.role, { message: 'Choose the role.' });
    },
    { name: 'faculty' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        const { employeeId, name, department, role } = this.model();
        const saved = await this.faculty.update(this.person().id, {
          employeeId: employeeId.trim(),
          name: name.trim(),
          department,
          role,
        });
        this.notify.success('Faculty member saved.');
        // People who gave themselves another role may not be able to open the faculty page now.
        await this.router.navigate(
          canOpenFaculty(this.auth.user(), saved) ? ['/faculty', saved.id] : [homePath(saved.role)],
        );
      },
      (error) => this.notify.apiError(error),
    );
  }
}

function toFormValue({ employeeId, name, department, role }: User): Required<UpdateUserRequest> {
  return { employeeId, name, department, role };
}
