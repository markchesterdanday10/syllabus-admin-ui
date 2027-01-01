import { Directive, TemplateRef, inject, input } from '@angular/core';

/**
 * Custom content for the cells of one column:
 * `<ng-template appTableCell="status" let-row>…</ng-template>`. The column's `value` is still what
 * gets exported.
 */
@Directive({ selector: 'ng-template[appTableCell]' })
export class TableCellDirective {
  readonly key = input.required<string>({ alias: 'appTableCell' });
  readonly template = inject<TemplateRef<{ $implicit: unknown }>>(TemplateRef);
}
