import { Directive } from '@angular/core';

/** The facts on a detail page: a `<div>` with a `<dt>` and its `<dd>`s for each, in as many columns as fit. */
@Directive({
  host: {
    class:
      'grid grid-cols-[repeat(auto-fill,minmax(min(100%,--spacing(60)),1fr))] gap-x-6 gap-y-4 [&_dd]:wrap-anywhere [&_dt]:text-xs/relaxed [&_dt]:font-medium [&_dt]:text-muted-foreground',
  },
  selector: 'dl[appDetailList]',
})
export class DetailListDirective {}
