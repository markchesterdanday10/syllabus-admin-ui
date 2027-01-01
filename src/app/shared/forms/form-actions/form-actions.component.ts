import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { SubmitButtonComponent } from '../submit-button/submit-button.component';

/** The end of a form page: a submit button, labelled by the projected content, and Cancel. */
@Component({
  host: { class: 'flex flex-wrap items-center gap-2' },
  imports: [HlmButton, RouterLink, SubmitButtonComponent],
  selector: 'app-form-actions',
  templateUrl: './form-actions.component.html',
})
export class FormActionsComponent {
  readonly pending = input.required<boolean>();
  /** Router path to return to without saving. */
  readonly cancelLink = input.required<string>();
}
