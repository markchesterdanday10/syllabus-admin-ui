import { Component, computed, input } from '@angular/core';
import { SYLLABUS_STATUS_LABELS, SyllabusStatus } from '../../core/models';

@Component({
  host: {
    '[style.background]': 'token("background")',
    '[style.color]': 'token("text")',
  },
  selector: 'app-status-chip',
  styles: `
    :host {
      display: inline-block;
      padding: 2px var(--app-space-sm);
      border-radius: var(--mat-sys-corner-extra-small);
      font: var(--mat-sys-label-medium);
      white-space: nowrap;
    }
  `,
  template: `{{ label() }}`,
})
export class StatusChip {
  readonly status = input.required<SyllabusStatus>();

  protected readonly label = computed(() => SYLLABUS_STATUS_LABELS[this.status()]);

  protected token(part: 'background' | 'text'): string {
    return `var(--app-status-${this.status()}-${part})`;
  }
}
