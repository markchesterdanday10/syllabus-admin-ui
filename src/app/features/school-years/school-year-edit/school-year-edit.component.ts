import { Component, computed, inject, input, resource } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { SchoolYear } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { SchoolYearFormComponent } from '../school-year-form/school-year-form.component';
import { SchoolYearsService } from '../school-years.service';

@Component({
  imports: [HlmButton, LoadStateComponent, PageHeaderComponent, SchoolYearFormComponent],
  selector: 'app-school-year-edit',
  templateUrl: './school-year-edit.component.html',
})
export class SchoolYearEditComponent {
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly schoolYears = inject(SchoolYearsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly schoolYear = resource({
    id: handedOver('school-year'),
    params: () => this.id(),
    loader: ({ params: id }) => this.schoolYears.get(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.schoolYear.hasValue() ? this.schoolYear.value() : undefined,
  );

  protected async delete({ id, title }: SchoolYear): Promise<void> {
    const deleted = await this.confirm.open({
      title: 'Delete school year?',
      message: `${title} will be deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
      action: () => this.schoolYears.delete(id),
    });
    if (deleted) {
      this.notify.success('School year deleted.');
      await this.router.navigateByUrl('/school-years');
    }
  }
}
