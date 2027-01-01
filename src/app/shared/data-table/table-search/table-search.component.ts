import {
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmLabel } from '@spartan-ng/helm/label';
import { SEARCH_DELAY_MS } from './table-search.constant';

/** Search box that reports what was typed after a short pause. */
@Component({
  host: { class: 'grid gap-2' },
  imports: [HlmInputGroupImports, HlmLabel, NgIcon],
  providers: [provideIcons({ lucideSearch })],
  selector: 'app-table-search',
  templateUrl: './table-search.component.html',
})
export class TableSearchComponent {
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('box');
  private timer?: ReturnType<typeof setTimeout>;

  readonly label = input.required<string>();
  /** The search in use. */
  readonly value = input.required<string>();
  readonly valueChange = output<string>();

  protected readonly text = signal('');

  constructor() {
    // Follows Back and Forward, but never replaces what is being typed or a space at its end.
    effect(() => {
      const value = this.value();
      if (this.timer === undefined && untracked(this.text).trim() !== value) {
        this.text.set(value);
      }
    });
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  /** Empties the box and moves focus to it, without reporting a change. */
  clear(): void {
    this.cancel();
    this.text.set('');
    this.box().nativeElement.focus();
  }

  protected type(text: string): void {
    this.text.set(text);
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (text.trim() !== this.value()) {
        this.valueChange.emit(text.trim());
      }
    }, SEARCH_DELAY_MS);
  }

  private cancel(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
