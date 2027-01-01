import { LiveAnnouncer } from '@angular/cdk/a11y';
import { DialogRef } from '@angular/cdk/dialog';
import { Component, Injector, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDialogImports, HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { filter, firstValueFrom, merge } from 'rxjs';
import { ConfirmOptions } from '../interface/confirm-options.interface';

/** Open it with `ConfirmService`. */
@Component({
  host: { class: 'grid gap-4' },
  imports: [HlmButton, HlmDialogImports, HlmSpinner],
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly dialogRef = inject(BrnDialogRef);

  protected readonly options = injectBrnDialogContext<ConfirmOptions>();
  protected readonly running = signal(false);

  constructor() {
    // Spartan's own ways to close cannot be turned off once the dialog is open, so it never uses them.
    const { backdropClick, keydownEvents } = inject(DialogRef);
    merge(backdropClick, keydownEvents.pipe(filter(({ key }) => key === 'Escape')))
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.cancel());
  }

  protected cancel(): void {
    if (!this.running()) {
      this.dialogRef.close();
    }
  }

  protected async confirm(): Promise<void> {
    // The buttons still work for a moment while a cancelled dialog fades out.
    if (this.running() || !this.dialogRef.open) {
      return;
    }
    this.running.set(true);
    void this.announcer.announce('Please wait');

    await Promise.allSettled([this.options.action()]);
    // Does nothing after the browser's Back button, which closes dialogs even while they are busy.
    this.dialogRef.close();
  }
}

/** Resolves after the dialog has closed, and rejects if the confirmed action failed. */
export async function openConfirmDialog(
  injector: Injector,
  options: ConfirmOptions,
): Promise<boolean> {
  let outcome: Promise<unknown> | undefined;
  const dialogRef = injector.get(HlmDialogService).open(ConfirmDialogComponent, {
    context: { ...options, action: () => (outcome = options.action()) },
    disableClose: true,
    role: 'alertdialog',
    showCloseButton: false,
  });
  await firstValueFrom(dialogRef.closed$);

  await outcome;
  return outcome !== undefined;
}
