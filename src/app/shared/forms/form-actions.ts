import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { SubmitButton } from './submit-button';

/** The end of a form page: a submit button, labelled by the projected content, and Cancel. */
@Component({
  imports: [MatButtonModule, RouterLink, SubmitButton],
  selector: 'app-form-actions',
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--app-space-sm);
    }
  `,
  template: `
    <app-submit-button [pending]="pending()"><ng-content /></app-submit-button>
    <a matButton [routerLink]="cancelLink()">Cancel</a>
  `,
})
export class FormActions {
  readonly pending = input.required<boolean>();
  /** Router path to return to without saving. */
  readonly cancelLink = input.required<string>();
}
