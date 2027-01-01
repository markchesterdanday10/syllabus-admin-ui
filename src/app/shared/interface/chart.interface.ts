import { Params } from '@angular/router';

export interface Bar {
  label: string;
  count: number;
}

export interface ChartRow extends Bar {
  /** Narrows the list at `listPath` down to what was counted. */
  filter: Params;
}
