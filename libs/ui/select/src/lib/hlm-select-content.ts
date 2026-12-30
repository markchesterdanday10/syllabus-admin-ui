import { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ElementRef,
  inject,
  DestroyRef,
} from '@angular/core';
import { BrnSelectContent, BrnSelectList } from '@spartan-ng/brain/select';
import { classes, hlm } from '@spartan-ng/helm/utils';
import { HlmSelectScrollDown } from './hlm-select-scroll-down';
import { HlmSelectScrollUp } from './hlm-select-scroll-up';

@Component({
  selector: 'hlm-select-content',
  exportAs: 'hlmSelectContent',
  imports: [HlmSelectScrollUp, HlmSelectScrollDown, BrnSelectList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnSelectContent],
  template: `
    @if (showScroll()) {
      <hlm-select-scroll-up />
    }

    <div brnSelectList [class]="_computedListboxClasses()">
      <ng-content />
    </div>

    @if (showScroll()) {
      <hlm-select-scroll-down />
    }
  `,
})
export class HlmSelectContent {
  // Ours: the list scrolls instead of the box around it, unless the box has scroll buttons. Something that
  // scrolls has to take the focus, except for the list of a combobox, which the arrow keys scroll.
  protected readonly _computedListboxClasses = computed(() =>
    hlm('flex flex-col', !this.showScroll() && 'no-scrollbar min-h-0 scroll-py-1 overflow-y-auto'),
  );

  public readonly showScroll = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

  constructor() {
    classes(() => [
      'bg-popover no-scrollbar text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 max-h-72 min-w-36 flex-col rounded-lg shadow-md ring-1 duration-100 relative flex w-(--brn-select-width) overflow-hidden',
      this.showScroll() && 'scroll-py-6 overflow-y-auto',
    ]);

    this._ignoreRestingMouse();
  }

  /**
   * Ours. A list that opens or scrolls under a resting mouse would highlight the option there, and Enter
   * would choose it. Only a mouse that moves may change what the keyboard is on.
   */
  private _ignoreRestingMouse(): void {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const listeners = new AbortController();
    inject(DestroyRef).onDestroy(() => listeners.abort());
    const options = { capture: true, signal: listeners.signal };

    let last: MouseEvent | undefined;
    // Comes after the options have heard that the mouse is on them.
    element.ownerDocument.addEventListener('mousemove', (event) => (last = event), options);
    element.addEventListener(
      'mouseenter',
      (event) => {
        last ??= event;
        if (event.clientX === last.clientX && event.clientY === last.clientY) {
          event.stopPropagation();
        }
      },
      options,
    );
  }
}
