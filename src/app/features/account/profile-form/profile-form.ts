import { Component, computed, inject, input, linkedSignal, untracked } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { DEPARTMENTS, DEPARTMENT_LABELS, User } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { requiredText } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';
import { SelectField } from '../../../shared/select-field/select-field';
import { AccountService } from '../account.service';

@Component({
  host: { class: 'mt-8 block border-t' },
  imports: [DetailList, FormField, HlmFieldImports, HlmInput, SelectField, SubmitButton],
  selector: 'app-profile-form',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">Profile</h2>
    <form class="mt-4 flex flex-col gap-4" novalidate (submit)="submit($event)">
      <div hlmField>
        <label hlmFieldLabel for="profile-employeeId">Employee ID</label>
        <input
          hlmInput
          id="profile-employeeId"
          autocomplete="off"
          spellcheck="false"
          [formField]="form.employeeId"
        />
        <hlm-field-error>{{ form.employeeId().errors()[0]?.message }}</hlm-field-error>
      </div>

      <div hlmField>
        <label hlmFieldLabel for="profile-name">Full name</label>
        <input hlmInput id="profile-name" autocomplete="name" [formField]="form.name" />
        <hlm-field-error>{{ form.name().errors()[0]?.message }}</hlm-field-error>
      </div>

      @if (canChangeDepartment()) {
        <app-select-field
          label="Department"
          [options]="departmentOptions"
          [formField]="form.department"
        />
      } @else {
        <dl appDetailList>
          <div class="col-span-full">
            <dt>Department</dt>
            <dd>{{ departmentLabels[user().department] }}</dd>
            <dd class="text-xs/relaxed text-muted-foreground">
              Only an administrator can change your department.
            </dd>
          </div>
        </dl>
      }

      <app-submit-button class="self-start" [pending]="form().submitting()">
        Save profile
      </app-submit-button>
    </form>
  `,
})
export class ProfileForm {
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
