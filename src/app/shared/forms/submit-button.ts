import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

/** Full-width submit button. While pending it stays focusable, so keyboard users keep their place. */
@Component({
  imports: [MatButtonModule, MatProgressSpinnerModule],
  selector: 'app-submit-button',
  styles: `
    :host {
      display: block;
    }

    button {
      width: 100%;
    }
  `,
  template: `
    <button
      matButton="filled"
      type="submit"
      disabledInteractive
      [disabled]="pending()"
      [showProgress]="pending()"
    >
      <ng-content />
      @if (pending()) {
        <mat-progress-spinner
          progressIndicator
          mode="indeterminate"
          diameter="20"
          aria-label="Please wait"
        />
      }
    </button>
  `,
})
export class SubmitButton {
  readonly pending = input.required<boolean>();
}
