import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  SYLLABUS_STATUSES,
  SYLLABUS_STATUS_LABELS,
  Syllabus,
  SyllabusStatus,
} from '../../../core/models';
import { NotifyService } from '../../../core/notify/notify.service';
import { SyllabiService } from '../syllabi.service';

/** For reviewers. Choosing a status saves it at once. */
@Component({
  imports: [MatButtonModule, MatIconModule, MatMenuModule, MatProgressSpinnerModule],
  selector: 'app-status-menu',
  template: `
    <!-- While saving it stays focusable, and the menu does not open. -->
    <button
      matButton="outlined"
      type="button"
      disabledInteractive
      [disabled]="saving()"
      [showProgress]="saving()"
      [matMenuTriggerFor]="menu"
    >
      Set status
      <mat-icon iconPositionEnd>arrow_drop_down</mat-icon>
      @if (saving()) {
        <mat-progress-spinner
          progressIndicator
          mode="indeterminate"
          diameter="20"
          aria-label="Please wait"
        />
      }
    </button>
    <mat-menu #menu="matMenu" aria-label="Status">
      @for (status of statuses; track status) {
        <button
          mat-menu-item
          role="menuitemradio"
          type="button"
          [attr.aria-checked]="status === syllabus().status"
          (click)="choose(status)"
        >
          <mat-icon>
            {{ status === syllabus().status ? 'radio_button_checked' : 'radio_button_unchecked' }}
          </mat-icon>
          <span>{{ labels[status] }}</span>
        </button>
      }
    </mat-menu>
  `,
})
export class StatusMenu {
  private readonly destroyRef = inject(DestroyRef);
  private readonly notify = inject(NotifyService);
  private readonly syllabi = inject(SyllabiService);

  readonly syllabus = input.required<Syllabus>();
  /** The syllabus as it was saved. */
  readonly saved = output<Syllabus>();

  protected readonly labels = SYLLABUS_STATUS_LABELS;
  protected readonly statuses = SYLLABUS_STATUSES;
  protected readonly saving = signal(false);

  protected async choose(status: SyllabusStatus): Promise<void> {
    const { id, status: current } = this.syllabus();
    // The second click of a double-click can land while the menu is still closing.
    if (status === current || this.saving()) {
      return;
    }
    this.saving.set(true);
    try {
      const saved = await this.syllabi.setStatus(id, status);
      // The user may have moved on to another syllabus or page.
      if (!this.destroyRef.destroyed) {
        this.saved.emit(saved);
        this.notify.success(`Status set to ${SYLLABUS_STATUS_LABELS[saved.status]}.`);
      }
    } catch (error) {
      // Also reported on another page, or the user would believe that the status was saved.
      this.notify.apiError(error);
    } finally {
      this.saving.set(false);
    }
  }
}
