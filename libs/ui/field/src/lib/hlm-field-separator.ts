import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { classes } from '@spartan-ng/helm/utils';

@Component({
  selector: 'hlm-field-separator',
  exportAs: 'hlmFieldSeparator',
  imports: [HlmSeparator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'field-separator' },
  templateUrl: './hlm-field-separator.html',
})
export class HlmFieldSeparator {
  constructor() {
    classes(
      () => '-my-2 h-5 text-xs/relaxed group-data-[variant=outline]/field-group:-mb-2 relative',
    );
  }
}
