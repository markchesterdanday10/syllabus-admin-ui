import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { map, of, switchMap, timer } from 'rxjs';
import { LOADING_BAR_DELAY_MS } from './loading-bar.constant';

/** Shown along the bottom edge of its positioned parent while a page takes long to load. */
@Component({
  host: { class: 'absolute inset-x-0 bottom-0' },
  imports: [HlmProgressImports],
  selector: 'app-loading-bar',
  templateUrl: './loading-bar.component.html',
})
export class LoadingBarComponent {
  protected readonly visible = toSignal(
    toObservable(inject(Router).currentNavigation).pipe(
      switchMap((navigation) =>
        navigation ? timer(LOADING_BAR_DELAY_MS).pipe(map(() => true)) : of(false),
      ),
    ),
    { initialValue: false },
  );
}
