import { Component, computed, inject, input, resource } from '@angular/core';
import { DetailList } from '../../../shared/detail-list/detail-list';
import { formatDate } from '../../../shared/format';
import { LoadState } from '../../../shared/load-state/load-state';
import { StatusChip } from '../../../shared/status-chip/status-chip';
import { SyllabiService } from '../syllabi.service';

/** What a syllabus looked like before each edit, newest first. */
@Component({
  host: { class: 'block max-w-160' },
  imports: [DetailList, LoadState, StatusChip],
  selector: 'app-syllabus-versions',
  template: `
    <h2 class="mt-8 mb-3 text-base font-semibold">Past versions</h2>
    <app-load-state
      [loading]="versions.isLoading()"
      [error]="versions.error()"
      (retry)="versions.reload()"
    />
    @for (version of loaded(); track version.id) {
      <details class="border-t">
        <summary class="cursor-pointer py-3 font-medium wrap-anywhere">
          Version {{ version.version }}, replaced
          <time [attr.datetime]="version.replacedAt">{{ formatDate(version.replacedAt) }}</time> by
          {{ version.replacedBy.name }}
        </summary>
        <dl appDetailList class="pt-2 pb-6">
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
          <div class="col-span-full">
            <dt>Description</dt>
            <dd class="whitespace-pre-wrap">{{ version.description }}</dd>
          </div>
        </dl>
      </details>
    } @empty {
      @if (loaded()) {
        <p class="text-muted-foreground">
          No past versions. Each edit will keep the previous version here.
        </p>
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
