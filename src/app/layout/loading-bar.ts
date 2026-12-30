import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { map, of, switchMap, timer } from 'rxjs';

/** Long enough that quick page loads do not flash the bar. */
export const LOADING_BAR_DELAY_MS = 250;

/** Shown along the bottom edge of its positioned parent while a page takes long to load. */
@Component({
  host: { class: 'absolute inset-x-0 bottom-0' },
  imports: [HlmProgressImports],
  selector: 'app-loading-bar',
  template: `
    @if (visible()) {
      <hlm-progress class="flex rounded-none" aria-label="Loading page">
        <hlm-progress-indicator />
      </hlm-progress>
    }
  `,
})
export class LoadingBar {
  protected readonly visible = toSignal(
    toObservable(inject(Router).currentNavigation).pipe(
      switchMap((navigation) =>
        navigation ? timer(LOADING_BAR_DELAY_MS).pipe(map(() => true)) : of(false),
      ),
    ),
    { initialValue: false },
  );
}
