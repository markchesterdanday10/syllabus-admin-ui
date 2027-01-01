import { Component, computed, inject, input, resource } from '@angular/core';
import { DetailListDirective } from '../../../shared/detail-list/detail-list.directive';
import { formatDate } from '../../../shared/format';
import { handedOver } from '../../../shared/handed-over';
import { LoadStateComponent } from '../../../shared/load-state/load-state.component';
import { StatusChipComponent } from '../../../shared/status-chip/status-chip.component';
import { SyllabiService } from '../syllabi.service';

/** What a syllabus looked like before each edit, newest first. */
@Component({
  host: { class: 'block max-w-160' },
  imports: [DetailListDirective, LoadStateComponent, StatusChipComponent],
  selector: 'app-syllabus-versions',
  templateUrl: './syllabus-versions.component.html',
})
export class SyllabusVersionsComponent {
  private readonly syllabi = inject(SyllabiService);

  readonly syllabusId = input.required<string>();

  protected readonly formatDate = formatDate;

  protected readonly versions = resource({
    id: handedOver('syllabus-versions'),
    params: () => this.syllabusId(),
    loader: ({ params: id }) => this.syllabi.listVersions(id),
  });
  /** Reading the value of a failed resource throws. */
  protected readonly loaded = computed(() =>
    this.versions.hasValue() ? this.versions.value() : undefined,
  );
}
