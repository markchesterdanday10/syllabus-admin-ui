import { Injector, Service, inject } from '@angular/core';
import { NotifyService } from '../../core/notify/notify.service';
import { ConfirmOptions } from '../interface/confirm-options.interface';

/** Asks before doing something. The dialog's code is only loaded the first time it opens. */
@Service()
export class ConfirmService {
  private readonly injector = inject(Injector);
  private readonly notify = inject(NotifyService);
  private isOpen = false;

  /**
   * Resolves after the dialog has closed: true when the action succeeded, false when the user
   * cancelled or the action failed. A failure has already been shown to the user by then.
   */
  async open(options: ConfirmOptions): Promise<boolean> {
    // The second click of a double-click can land before the dialog covers the page.
    if (this.isOpen) {
      return false;
    }
    this.isOpen = true;
    try {
      const { openConfirmDialog } = await import('./confirm-dialog.component');
      return await openConfirmDialog(this.injector, options);
    } catch (error) {
      this.notify.apiError(error);
      return false;
    } finally {
      this.isOpen = false;
    }
  }
}
