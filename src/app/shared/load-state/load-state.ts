import { Component, ElementRef, computed, inject, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { toApiError } from '../../core/http/api-error';

/** Shows that something is loading, or why it could not be loaded. Otherwise it is empty. */
@Component({
  host: { tabindex: '-1' },
  imports: [MatButtonModule, MatProgressSpinnerModule],
  selector: 'app-load-state',
  styles: `
    :host {
      display: block;
      /* Focused from code only, to keep the user's place after "Try again". */
      outline: none;
    }

    mat-progress-spinner {
      margin: var(--app-space-lg) auto;
      /* Quick loads do not flash the spinner. */
      animation: appear 0s 250ms backwards;
    }

    @keyframes appear {
      from {
        visibility: hidden;
      }
    }

    .error {
      padding: var(--app-space-lg) var(--app-space-md);
      text-align: center;
    }

    p {
      margin: 0;
    }

    button {
      margin-block-start: var(--app-space-md);
    }
  `,
  template: `
    @if (loading()) {
      <mat-progress-spinner mode="indeterminate" diameter="40" aria-label="Loading" />
    }
    <div role="alert">
      @if (failure(); as failure) {
        <div class="error">
          <p>{{ failure.message }}</p>
          @if (canRetry()) {
            <button matButton="outlined" type="button" (click)="tryAgain()">Try again</button>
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
