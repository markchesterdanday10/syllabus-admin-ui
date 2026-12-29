import { Component, inject, input, signal } from '@angular/core';
import { FormField, form, readonly } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredText } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';

const MAX_LENGTH = 2000;

@Component({
  imports: [FormField, MatFormFieldModule, MatInputModule, SubmitButton],
  selector: 'app-comment-form',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: var(--app-space-sm);
    }

    app-submit-button {
      align-self: flex-start;
    }
  `,
  template: `
    <form novalidate (submit)="submit($event)">
      <mat-form-field>
        <mat-label>Add a comment</mat-label>
        <textarea matInput rows="3" [formField]="form.body"></textarea>
        <!-- Also keeps the line of the error free, so nothing moves when one appears. -->
        <mat-hint>Up to {{ maxLength }} characters</mat-hint>
        <mat-error>{{ form.body().errors()[0]?.message }}</mat-error>
      </mat-form-field>
      <app-submit-button [pending]="form().submitting()">Post comment</app-submit-button>
    </form>
  `,
})
export class CommentForm {
  private readonly notify = inject(NotifyService);

  /** Posts the text. The form is emptied once this succeeds. */
  readonly post = input.required<(body: string) => Promise<void>>();

  protected readonly maxLength = MAX_LENGTH;
  private readonly model = signal({ body: '' });
  protected readonly form = form(
    this.model,
    (path) => {
      requiredText(path.body, 'Enter a comment.', MAX_LENGTH);
      // Text typed while posting would be lost when the form is emptied.
      readonly(path.body, ({ state }) => state.submitting());
    },
    { name: 'comment' },
  );

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    let posted = false;
    await submitForm(
      this.form,
      async () => {
        await this.post()(this.model().body.trim());
        posted = true;
      },
      (error) => this.notify.apiError(error),
    );
    // Only now: `submitForm` would move the focus to the empty field, which shows an error once left.
    if (posted) {
      this.form().reset({ body: '' });
    }
  }
}
