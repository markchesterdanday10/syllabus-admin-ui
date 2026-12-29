import { Component, computed, inject, input, resource } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { SchoolYear } from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { ConfirmService } from '../../../shared/confirm-dialog/confirm.service';
import { LoadState } from '../../../shared/load-state/load-state';
import { PageHeader } from '../../../shared/page-header/page-header';
import { SchoolYearForm } from '../school-year-form/school-year-form';
import { SchoolYearsService } from '../school-years.service';

@Component({
  imports: [LoadState, MatButtonModule, PageHeader, SchoolYearForm],
  selector: 'app-school-year-edit',
  template: `
    <app-page-header heading="Edit school year" backLink="/school-years" backLabel="School years">
      @if (loaded(); as schoolYear) {
        <button matButton="outlined" type="button" (click)="delete(schoolYear)">Delete</button>
      }
    </app-page-header>
    <app-load-state
      [loading]="schoolYear.isLoading()"
      [error]="schoolYear.error()"
      (retry)="schoolYear.reload()"
    />
    @if (loaded(); as schoolYear) {
      <app-school-year-form [schoolYear]="schoolYear" />
    }
  `,
})
export class SchoolYearEdit {
  private readonly confirm = inject(ConfirmService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly schoolYears = inject(SchoolYearsService);

  /** From the route. */
  readonly id = input.required<string>();

  protected readonly schoolYear = resource({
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
