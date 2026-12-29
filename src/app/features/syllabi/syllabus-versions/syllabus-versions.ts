import { Component, computed, inject, input, resource } from '@angular/core';
import { formatDate } from '../../../shared/format';
import { LoadState } from '../../../shared/load-state/load-state';
import { StatusChip } from '../../../shared/status-chip/status-chip';
import { SyllabiService } from '../syllabi.service';

/** What a syllabus looked like before each edit, newest first. */
@Component({
  imports: [LoadState, StatusChip],
  selector: 'app-syllabus-versions',
  styles: `
    :host {
      display: block;
    }

    h2 {
      margin: 0 0 var(--app-space-md);
      font: var(--mat-sys-title-large);
    }

    details {
      border-block-start: 1px solid var(--mat-sys-outline-variant);
      overflow-wrap: anywhere;
    }

    summary {
      padding-block: 12px;
      border-radius: var(--mat-sys-corner-extra-small);
      font: var(--mat-sys-title-small);
      cursor: pointer;

      &:focus-visible {
        outline: 2px solid var(--mat-sys-primary);
        outline-offset: -2px;
      }
    }

    dl {
      display: grid;
      gap: var(--app-space-md);
      margin: 0;
      padding-block: var(--app-space-sm) var(--app-space-lg);
    }

    dt {
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-label-large);
    }

    dd {
      margin: 0;
      font: var(--mat-sys-body-large);
    }

    .description {
      white-space: pre-wrap;
    }

    .empty {
      margin: 0;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
  template: `
    <h2>Past versions</h2>
    <app-load-state
      [loading]="versions.isLoading()"
      [error]="versions.error()"
      (retry)="versions.reload()"
    />
    @for (version of loaded(); track version.id) {
      <details>
        <summary>
          Version {{ version.version }}, replaced
          <time [attr.datetime]="version.replacedAt">{{ formatDate(version.replacedAt) }}</time> by
          {{ version.replacedBy.name }}
        </summary>
        <dl>
          <div>
            <dt>Title</dt>
            <dd>{{ version.title }}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd><app-status-chip [status]="version.status" /></dd>
          </div>
          <div>
            <dt>Subject</dt>
            <dd>{{ version.subject.courseCode }}: {{ version.subject.title }}</dd>
          </div>
          <div>
            <dt>School year</dt>
            <dd>{{ version.schoolYear.title }}</dd>
          </div>
          @if (version.file; as file) {
            <div>
              <dt>File</dt>
              <dd>{{ file.name }}</dd>
            </div>
          }
          <div>
            <dt>Description</dt>
            <dd class="description">{{ version.description }}</dd>
          </div>
        </dl>
      </details>
    } @empty {
      @if (loaded()) {
        <p class="empty">No past versions. Each edit will keep the previous version here.</p>
      }
    }
  `,
})
export class SyllabusVersions {
  private readonly syllabi = inject(SyllabiService);

  readonly syllabusId = input.required<string>();

  protected readonly formatDate = formatDate;

  protected readonly versions = resource({
    params: () => this.syllabusId(),
    loader: ({ params: id }) => this.syllabi.listVersions(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.versions.hasValue() ? this.versions.value() : undefined,
  );
}
