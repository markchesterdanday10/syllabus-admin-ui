import { Component, computed, input } from '@angular/core';
import { SYLLABUS_STATUS_LABELS, SyllabusStatus } from '../../core/models';

@Component({
  host: {
    class: 'inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
    '[style.background]': 'token("background")',
    '[style.color]': 'token("text")',
  },
  selector: 'app-status-chip',
  templateUrl: './status-chip.component.html',
})
export class StatusChipComponent {
  readonly status = input.required<SyllabusStatus>();

  protected readonly label = computed(() => SYLLABUS_STATUS_LABELS[this.status()]);

  protected token(part: 'background' | 'text'): string {
    return `var(--app-status-${this.status()}-${part})`;
  }
}
