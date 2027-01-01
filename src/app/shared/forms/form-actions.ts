import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { SubmitButton } from './submit-button/submit-button';

/** The end of a form page: a submit button, labelled by the projected content, and Cancel. */
@Component({
  host: { class: 'flex flex-wrap items-center gap-2' },
  imports: [HlmButton, RouterLink, SubmitButton],
  selector: 'app-form-actions',
  template: `
    <app-submit-button [pending]="pending()"><ng-content /></app-submit-button>
    <a hlmBtn variant="ghost" [routerLink]="cancelLink()">Cancel</a>
  `,
})
export class FormActions {
  readonly pending = input.required<boolean>();
  /** Router path to return to without saving. */
  readonly cancelLink = input.required<string>();
}
