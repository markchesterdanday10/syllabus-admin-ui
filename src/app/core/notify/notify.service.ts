import { Service, signal } from '@angular/core';
import { Message } from '../../shared/interface/message.interface';
import { toApiError } from '../http/api-error';

/** Short messages at the bottom of the screen, one at a time. The `Messages` component shows them. */
@Service()
export class NotifyService {
  private readonly messageState = signal<Message | null>(null);

  /** The latest one, also after it has left the screen. */
  readonly message = this.messageState.asReadonly();

  success(text: string): void {
    this.messageState.set({ text, isError: false });
  }

  /** Stays until dismissed or replaced, and is announced to screen readers immediately. */
  error(text: string): void {
    this.messageState.set({ text, isError: true });
  }

  /** For a failed API call. An ended session is skipped: the interceptor already reports it. */
  apiError(error: unknown): void {
    const { code, message } = toApiError(error);
    if (code !== 'unauthenticated') {
      this.error(message);
    }
  }
}
