import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { DEPARTMENTS, DEPARTMENT_LABELS, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredText } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';
import { AccountService } from '../account.service';

@Component({
  imports: [FormField, MatFormFieldModule, MatInputModule, MatSelectModule, SubmitButton],
  selector: 'app-profile-form',
  styleUrl: '../account-section.scss',
  styles: `
    dt,
    .note {
      color: var(--mat-sys-on-surface-variant);
    }

    dt {
      font: var(--mat-sys-label-large);
    }

    dd:not(.note) {
      font: var(--mat-sys-body-large);
    }
  `,
  template: `
    <h2>Profile</h2>
    <form novalidate (submit)="submit($event)">
      <mat-form-field>
        <mat-label>Employee ID</mat-label>
        <input matInput autocomplete="off" spellcheck="false" [formField]="form.employeeId" />
        <mat-error>{{ form.employeeId().errors()[0]?.message }}</mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Full name</mat-label>
        <input matInput autocomplete="name" [formField]="form.name" />
        <mat-error>{{ form.name().errors()[0]?.message }}</mat-error>
      </mat-form-field>

      @if (canChangeDepartment()) {
        <mat-form-field>
          <mat-label>Department</mat-label>
          <mat-select [formField]="form.department">
            @for (department of departments; track department) {
              <mat-option [value]="department">{{ departmentLabels[department] }}</mat-option>
            }
          </mat-select>
          <mat-error>{{ form.department().errors()[0]?.message }}</mat-error>
        </mat-form-field>
      } @else {
        <dl>
          <dt>Department</dt>
          <dd>{{ departmentLabels[user().department] }}</dd>
          <dd class="note">Only an administrator can change your department.</dd>
        </dl>
      }

      <app-submit-button [pending]="form().submitting()">Save profile</app-submit-button>
    </form>
  `,
})
export class ProfileForm {
  private readonly account = inject(AccountService);
  private readonly notify = inject(NotifyService);

  readonly user = input.required<User>();

  protected readonly departments = DEPARTMENTS;
  protected readonly departmentLabels = DEPARTMENT_LABELS;
  /** The department decides which users an area chair can see. */
  protected readonly canChangeDepartment = computed(() => this.user().role !== 'area-chair');

  private readonly userId = computed(() => this.user().id);
  /** Starts over for another user only, so changing the email keeps what was typed here. */
  private readonly model = linkedSignal({
    source: this.userId,
    computation: () => {
      const { employeeId, name, department } = untracked(this.user);
      return { employeeId, name, department };
    },
  });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.employeeId, 'Enter your employee ID.', 40);
      requiredText(path.name, 'Enter your full name.', 120);
    },
    { name: 'profile' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    await submitForm(
      this.form,
      async () => {
        const { employeeId, name, department } = this.model();
        await this.account.updateProfile({
          employeeId: employeeId.trim(),
          name: name.trim(),
          ...(this.canChangeDepartment() && { department }),
        });
        this.notify.success('Profile saved.');
      },
      (error) => this.notify.apiError(error),
    );
  }
}
