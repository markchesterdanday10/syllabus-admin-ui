import { Service, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { toApiError } from '../http/api-error';

/** Short messages at the bottom of the screen. */
@Service()
export class NotifyService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.snackBar.open(message, undefined, { duration: 5000 });
  }

  /** Stays until dismissed or replaced, and is announced to screen readers immediately. */
  error(message: string): void {
    this.snackBar.open(message, 'Dismiss', { politeness: 'assertive' });
  }

  /** For a failed API call. An ended session is skipped: the interceptor already reports it. */
  apiError(error: unknown): void {
    const { code, message } = toApiError(error);
    if (code !== 'unauthenticated') {
      this.error(message);
    }
  }
}
