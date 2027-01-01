import { Component, ElementRef, computed, inject, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { toApiError } from '../../core/http/api-error';

/** Shows that something is loading, or why it could not be loaded. Otherwise it is empty. */
@Component({
  // Focused from code only, to keep the user's place after "Try again", so it shows no outline.
  host: { class: 'block outline-none', tabindex: '-1' },
  imports: [HlmButton, HlmSpinner],
  selector: 'app-load-state',
  templateUrl: './load-state.component.html',
})
export class LoadStateComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly loading = input.required<boolean>();
  /** Whatever the failed API call threw. */
  readonly error = input<unknown>();
  readonly retry = output();

  protected readonly failure = computed(() => {
    const error = this.error();
    if (this.loading() || error === undefined || error === null) {
      return null;
    }
    const failure = toApiError(error);
    // The interceptor reports an ended session and leaves the page.
    return failure.code === 'unauthenticated' ? null : failure;
  });

  /** Not when the answer would stay the same. */
  protected readonly canRetry = computed(() => {
    const code = this.failure()?.code;
    return code !== 'not-found' && code !== 'forbidden';
  });

  protected tryAgain(): void {
    // The button is about to disappear, which would drop the focus.
    this.host.nativeElement.focus({ preventScroll: true });
    this.retry.emit();
  }
}
