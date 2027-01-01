import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import {
  SYLLABUS_STATUSES,
  SYLLABUS_STATUS_LABELS,
  Syllabus,
  SyllabusStatus,
} from '../../../../core/models';
import { NotifyService } from '../../../../core/notify/notify.service';
import { SyllabiService } from '../../syllabi.service';

/** For reviewers. Choosing a status saves it at once. */
@Component({
  imports: [HlmButton, HlmDropdownMenuImports, HlmSpinner, NgIcon],
  providers: [provideIcons({ lucideChevronDown })],
  selector: 'app-status-menu',
  templateUrl: './status-menu.component.html',
})
export class StatusMenuComponent {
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
