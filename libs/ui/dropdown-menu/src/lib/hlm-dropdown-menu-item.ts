import { type BooleanInput } from '@angular/cdk/coercion';
import { hasModifierKey } from '@angular/cdk/keycodes';
import { CdkMenuItem } from '@angular/cdk/menu';
import {
  booleanAttribute,
  Directive,
  ElementRef,
  HOST_TAG_NAME,
  inject,
  input,
  Renderer2,
} from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';
import { HlmDropdownMenuFocusOnHover } from './hlm-dropdown-menu-focus-on-hover';

@Directive({
  selector: '[hlmDropdownMenuItem],hlm-dropdown-menu-item',
  exportAs: 'hlmDropdownMenuItem',
  hostDirectives: [
    {
      directive: CdkMenuItem,
      inputs: ['cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
    HlmDropdownMenuFocusOnHover,
  ],
  host: {
    'data-slot': 'dropdown-menu-item',
    '[attr.disabled]': '_isButton && disabled() ? "" : null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
    '[attr.data-variant]': 'variant()',
    '[attr.data-inset]': 'inset() ? "" : null',
  },
})
export class HlmDropdownMenuItem {
  protected readonly _isButton = inject(HOST_TAG_NAME) === 'button';

  public readonly disabled = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

  public readonly variant = input<'default' | 'destructive'>('default');

  public readonly inset = input<boolean, BooleanInput>(false, {
    transform: booleanAttribute,
  });

  constructor() {
    classes(
      () =>
        "hover:bg-accent focus:bg-accent hover:text-accent-foreground focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:hover:bg-destructive/20 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:hover:text-destructive data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[ng-icon]:text-destructive not-data-[variant=destructive]:hover:**:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground min-h-7 gap-2 rounded-md px-2 py-1 text-xs/relaxed data-inset:ps-7.5 [&_ng-icon:not([class*='text-'])]:text-[length:--spacing(3.5)] group/dropdown-menu-item relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_ng-icon]:pointer-events-none [&_ng-icon]:shrink-0",
    );

    if (inject(HOST_TAG_NAME) === 'a') {
      this._followLinkWithSpace();
    }
  }

  /**
   * Ours. Enter follows a link, but Space does not, and the CDK would then only close the menu. This
   * listens in the capture phase to come before the CDK.
   */
  private _followLinkWithSpace(): void {
    const link = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(Renderer2).listen(
      link,
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key === ' ' && !hasModifierKey(event)) {
          event.preventDefault();
          event.stopImmediatePropagation();
          link.click();
        }
      },
      { capture: true },
    );
  }
}
