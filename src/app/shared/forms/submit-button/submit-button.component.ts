import { Component, input } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';

/** Full-width submit button. While pending it stays focusable, so keyboard users keep their place. */
@Component({
  host: { class: 'block' },
  imports: [HlmButton, HlmSpinner],
  selector: 'app-submit-button',
  templateUrl: './submit-button.component.html',
})
export class SubmitButtonComponent {
  readonly pending = input.required<boolean>();
}
