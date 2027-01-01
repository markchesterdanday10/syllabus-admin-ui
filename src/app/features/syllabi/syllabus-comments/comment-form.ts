import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, form, readonly } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { NotifyService } from '../../../core/notify/notify.service';
import { requiredText } from '../../../shared/forms/rules';
import { SubmitButton } from '../../../shared/forms/submit-button/submit-button';
import { submitForm } from '../../../shared/forms/submit-form';

const MAX_LENGTH = 2000;

@Component({
  imports: [FormField, HlmFieldImports, HlmTextarea, SubmitButton],
  selector: 'app-comment-form',
  template: `
    <form class="flex flex-col gap-4" novalidate (submit)="submit($event)">
      <div hlmField>
        <label hlmFieldLabel for="body">Add a comment</label>
        <textarea
          hlmTextarea
          id="body"
          rows="3"
          class="field-sizing-fixed resize-y"
          [formField]="form.body"
        ></textarea>
        @if (!showsError()) {
          <p hlmFieldDescription>Up to {{ maxLength }} characters</p>
        }
        <hlm-field-error>{{ form.body().errors()[0]?.message }}</hlm-field-error>
      </div>
      <app-submit-button class="self-start" [pending]="form().submitting()">
        Post comment
      </app-submit-button>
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
  /** The hint makes room for the error. */
  protected readonly showsError = computed(() => {
    const body = this.form.body();
    return body.touched() && body.invalid();
  });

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
