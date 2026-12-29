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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

const SEARCH_DELAY_MS = 300;

/** Search box that reports what was typed after a short pause. */
@Component({
  imports: [MatFormFieldModule, MatIconModule, MatInputModule],
  selector: 'app-table-search',
  styles: `
    :host {
      display: block;
    }

    mat-form-field {
      width: 100%;
    }
  `,
  template: `
    <mat-form-field>
      <mat-label>{{ label() }}</mat-label>
      <mat-icon matPrefix>search</mat-icon>
      <input
        #box
        matInput
        type="search"
        autocomplete="off"
        [value]="text()"
        (input)="type(box.value)"
      />
    </mat-form-field>
  `,
})
export class TableSearch {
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
