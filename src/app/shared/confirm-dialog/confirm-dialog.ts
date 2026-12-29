import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, Injector, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
  MatDialogState,
} from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { ConfirmOptions } from './confirm.service';

const MESSAGE_ID = 'confirm-dialog-message';

/** Open it with `ConfirmService`. */
@Component({
  imports: [MatButtonModule, MatDialogModule, MatProgressSpinnerModule],
  selector: 'app-confirm-dialog',
  styles: `
    @use '@angular/material' as mat;

    mat-dialog-content {
      overflow-wrap: anywhere;
    }

    .destructive {
      @include mat.button-overrides(
        (
          filled-container-color: var(--mat-sys-error),
          filled-label-text-color: var(--mat-sys-on-error),
          filled-progress-active-indicator-color: var(--mat-sys-on-error),
          filled-state-layer-color: var(--mat-sys-on-error),
        )
      );
    }
  `,
  template: `
    <h2 mat-dialog-title>{{ options.title }}</h2>
    <mat-dialog-content [id]="messageId">{{ options.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton matDialogClose type="button" [disabled]="outcome() !== null">Cancel</button>
      <!-- Only aria-disabled while running: it keeps the focus and the colors behind the spinner. -->
      <button
        matButton="filled"
        type="button"
        [class.destructive]="options.destructive"
        [attr.aria-label]="options.confirmLabel"
        [aria-disabled]="outcome() !== null"
        [showProgress]="outcome() !== null"
        (click)="confirm()"
      >
        {{ options.confirmLabel }}
        <mat-spinner progressIndicator aria-hidden="true" diameter="20" />
      </button>
    </mat-dialog-actions>
  `,
})
export class ConfirmDialog {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly dialogRef = inject<MatDialogRef<ConfirmDialog>>(MatDialogRef);

  protected readonly options = inject<ConfirmOptions>(MAT_DIALOG_DATA);
  protected readonly messageId = MESSAGE_ID;

  /** The running or finished action. Null until the user confirms. */
  readonly outcome = signal<Promise<unknown> | null>(null);

  protected async confirm(): Promise<void> {
    if (this.outcome()) {
      return;
    }
    const outcome = this.options.action();
    this.outcome.set(outcome);
    this.dialogRef.disableClose = true;
    void this.announcer.announce('Please wait');

    await Promise.allSettled([outcome]);
    // The browser's Back button closes dialogs even while they are busy.
    if (this.dialogRef.getState() === MatDialogState.OPEN) {
      this.dialogRef.close();
    }
  }
}

/** Resolves after the dialog has closed, and rejects if the confirmed action failed. */
export async function openConfirmDialog(
  injector: Injector,
  options: ConfirmOptions,
): Promise<boolean> {
  const dialogRef = injector.get(MatDialog).open(ConfirmDialog, {
    ariaDescribedBy: MESSAGE_ID,
    data: options,
    maxWidth: 'calc(100vw - 32px)',
    role: 'alertdialog',
    width: '400px',
  });
  const dialog = dialogRef.componentInstance;
  await firstValueFrom(dialogRef.afterClosed(), { defaultValue: undefined });

  const outcome = dialog.outcome();
  await outcome;
  return outcome !== null;
}
