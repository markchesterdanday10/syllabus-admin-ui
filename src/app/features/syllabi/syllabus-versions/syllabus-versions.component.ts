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
  templateUrl: './syllabus-versions.component.html',
})
export class SyllabusVersionsComponent {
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
