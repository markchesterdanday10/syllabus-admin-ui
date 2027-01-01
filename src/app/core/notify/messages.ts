import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
} from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmToaster } from '@spartan-ng/helm/sonner';
import { Message } from '../../shared/interface/message.interface';
import { ThemeService } from '../theme/theme.service';
import { NotifyService } from './notify.service';

/** Screen readers only announce text in a live region that was already there a moment ago. */
export const LIVE_REGION_DELAY_MS = 150;

/**
 * Shows the messages of `NotifyService`. It is loaded separately because spartan's toaster is large,
 * but before the first message: without a connection it could not be loaded anymore to say so.
 */
@Component({
  host: { popover: 'manual', '(focusin)': 'rememberFocus($event)' },
  imports: [HlmToaster],
  selector: 'app-messages',
  template: `
    <hlm-toaster
      class="font-sans!"
      position="bottom-center"
      [theme]="theme.preference()"
      [toastOptions]="options"
    />
  `,
})
export class Messages {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly notify = inject(NotifyService);
  /** What had the focus before it moved into a message. */
  private cameFrom: HTMLElement | null = null;

  protected readonly theme = inject(ThemeService);
  protected readonly options = {
    // The toaster's own mark for the keyboard focus is hard to see.
    classes: { toast: 'outline-ring! focus-visible:outline-2! focus-visible:outline-offset-2!' },
  };

  constructor() {
    afterNextRender(() => {
      // An open dialog hides the rest of the app from screen readers, and messages with it.
      this.document.body.append(this.host);
      // jsdom has no popovers.
      this.host.showPopover?.();
    });
    inject(DestroyRef).onDestroy(() => this.host.remove());
    afterRenderEffect((onCleanup) => {
      const message = this.notify.message();
      if (message) {
        this.moveToFront();
        const timer = setTimeout(() => this.show(message), LIVE_REGION_DELAY_MS);
        onCleanup(() => clearTimeout(timer));
      }
    });
  }

  protected rememberFocus({ relatedTarget }: FocusEvent): void {
    const previous = relatedTarget instanceof HTMLElement ? relatedTarget : null;
    if (!this.host.contains(previous)) {
      this.cameFrom = previous;
    }
  }

  private show({ text, isError }: Message): void {
    const returnFocus = () => this.returnFocus();
    returnFocus();
    toast.dismiss();
    if (isError) {
      toast.error(text, {
        cancel: { label: 'Dismiss', onClick: returnFocus },
        duration: Infinity,
        important: true,
        onDismiss: returnFocus,
      });
    } else {
      toast.success(text, { duration: 5000, onAutoClose: returnFocus, onDismiss: returnFocus });
    }
  }

  /** Dialogs and menus that are already open would cover the message. Later ones are in front again. */
  private moveToFront(): void {
    if (this.document.querySelector('.cdk-overlay-popover')) {
      this.host.hidePopover();
      this.host.showPopover();
    }
  }

  /** A message is about to disappear, which would drop the focus if it is in there. */
  private returnFocus(): void {
    if (this.host.contains(this.document.activeElement)) {
      this.cameFrom?.focus({ preventScroll: true });
    }
  }
}
