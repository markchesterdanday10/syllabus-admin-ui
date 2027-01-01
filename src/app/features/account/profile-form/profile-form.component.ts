import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { DEPARTMENTS, DEPARTMENT_LABELS, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { requiredText } from '../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../shared/forms/submit-button/submit-button.component';
import { submitForm } from '../../../shared/forms/submit-form';
import { SelectFieldComponent } from '../../../shared/select-field/select-field.component';
import { AccountService } from '../account.service';

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [
    DetailListDirective,
    FormField,
    HlmFieldImports,
    HlmInput,
    SelectFieldComponent,
    SubmitButtonComponent,
  ],
  selector: 'app-profile-form',
  templateUrl: './profile-form.component.html',
})
export class ProfileFormComponent {
  private readonly account = inject(AccountService);
  private readonly notify = inject(NotifyService);

  readonly user = input.required<User>();

  protected readonly departmentLabels = DEPARTMENT_LABELS;
  protected readonly departmentOptions = DEPARTMENTS.map((value) => ({
    value,
    label: DEPARTMENT_LABELS[value],
  }));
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
