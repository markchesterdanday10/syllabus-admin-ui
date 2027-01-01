import { Component, computed, input, output, viewChild } from '@angular/core';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelect, HlmSelectImports } from '@spartan-ng/helm/select';
import { TableFilter } from '../../interface/table.interface';

/** A select above the table. Its value is empty when the filter is off. */
@Component({
  host: { class: 'grid min-w-0 grid-cols-1 gap-2' },
  imports: [HlmLabel, HlmSelectImports],
  selector: 'app-table-filter',
  templateUrl: './table-filter.component.html',
})
export class TableFilterComponent {
  private readonly select = viewChild.required(HlmSelect);

  readonly filter = input.required<TableFilter>();
  readonly value = input.required<string>();
  readonly valueChange = output<string>();

  protected readonly buttonId = computed(() => `table-filter-${this.filter().key}`);
  protected readonly labelOf = computed(() => {
    const labels = new Map(this.filter().options.map(({ value, label }) => [value, label]));
    return (value: string) => labels.get(value) ?? value;
  });

  focus(): void {
    this.select().focus();
  }
}
