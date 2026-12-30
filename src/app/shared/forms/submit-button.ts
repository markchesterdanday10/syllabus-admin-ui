import { Component, input } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

/** Full-width submit button. While pending it stays focusable, so keyboard users keep their place. */
@Component({
  host: { class: 'block' },
  imports: [HlmButton, HlmSpinner],
  selector: 'app-submit-button',
  template: `
    <button hlmBtn class="w-full" type="submit" [attr.aria-disabled]="pending() || null">
      @if (pending()) {
        <hlm-spinner aria-label="Please wait" data-icon="inline-start" />
      }
      <ng-content />
    </button>
  `,
})
export class SubmitButton {
  readonly pending = input.required<boolean>();
}
