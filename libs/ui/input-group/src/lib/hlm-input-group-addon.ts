import { Directive, input } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';
import { inputGroupAddonVariants } from './hlm-input-group-addon.constant';
import type { InputGroupAddonVariants } from './hlm-input-group-addon.type';

@Directive({
  selector: '[hlmInputGroupAddon],hlm-input-group-addon',
  exportAs: 'hlmInputGroupAddon',
  host: {
    role: 'group',
    'data-slot': 'input-group-addon',
    '[attr.data-align]': 'align()',
  },
})
export class HlmInputGroupAddon {
  public readonly align = input<InputGroupAddonVariants['align']>('inline-start');

  constructor() {
    classes(() => inputGroupAddonVariants({ align: this.align() }));
  }
}
