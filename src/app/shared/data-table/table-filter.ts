import { Component, computed, input, output, viewChild } from '@angular/core';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelect, HlmSelectImports } from '@spartan-ng/helm/select';
import { TableFilter } from '../interface/table.interface';

/** A select above the table. Its value is empty when the filter is off. */
@Component({
  host: { class: 'grid min-w-0 grid-cols-1 gap-2' },
  imports: [HlmLabel, HlmSelectImports],
  selector: 'app-table-filter',
  template: `
    <label hlmLabel [for]="buttonId()">{{ filter().label }}</label>
    <hlm-select
      [value]="value()"
      [itemToString]="labelOf()"
      (valueChange)="valueChange.emit($event ?? '')"
    >
      <!-- Spartan treats the empty value as nothing chosen, and shows the placeholder in grey. -->
      <hlm-select-trigger class="data-placeholder:text-foreground w-full" [buttonId]="buttonId()">
        <hlm-select-value placeholder="All" />
      </hlm-select-trigger>
      <hlm-select-content *hlmSelectPortal>
        <hlm-select-group>
          <hlm-select-item value="">All</hlm-select-item>
          @for (option of filter().options; track option.value) {
            <hlm-select-item [value]="option.value">{{ option.label }}</hlm-select-item>
          }
        </hlm-select-group>
      </hlm-select-content>
    </hlm-select>
  `,
})
export class TableFilterSelect {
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
