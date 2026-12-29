import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { map, of, switchMap, timer } from 'rxjs';

/** Long enough that quick page loads do not flash the bar. */
export const LOADING_BAR_DELAY_MS = 250;

/** Shown along the bottom edge of its positioned parent while a page takes long to load. */
@Component({
  imports: [MatProgressBarModule],
  selector: 'app-loading-bar',
  styles: `
    :host {
      position: absolute;
      inset-inline: 0;
      inset-block-end: 0;
    }
  `,
  template: `
    @if (visible()) {
      <mat-progress-bar mode="indeterminate" aria-label="Loading page" />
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
