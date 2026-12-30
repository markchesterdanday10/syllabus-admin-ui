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
  template: `
    @if (loading()) {
      <div class="appear-late flex justify-center py-6">
        <hlm-spinner class="text-2xl text-muted-foreground" aria-label="Loading" />
      </div>
    }
    <div role="alert">
      @if (failure(); as failure) {
        <div class="px-4 py-6 text-center">
          <p class="wrap-anywhere">{{ failure.message }}</p>
          @if (canRetry()) {
            <button hlmBtn class="mt-4" variant="outline" type="button" (click)="tryAgain()">
              Try again
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class LoadState {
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
