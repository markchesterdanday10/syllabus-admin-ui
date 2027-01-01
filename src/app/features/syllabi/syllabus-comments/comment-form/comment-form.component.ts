import { Component, computed, inject, input, signal } from '@angular/core';
import { FormField, form, readonly } from '@angular/forms/signals';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import { NotifyService } from '../../../../core/notify/notify.service';
import { requiredText } from '../../../../shared/forms/rules';
import { SubmitButtonComponent } from '../../../../shared/forms/submit-button/submit-button.component';
import { submitForm } from '../../../../shared/forms/submit-form';
import { MAX_LENGTH } from './comment-form.constant';

@Component({
  imports: [FormField, HlmFieldImports, HlmTextarea, SubmitButtonComponent],
  selector: 'app-comment-form',
  templateUrl: './comment-form.component.html',
})
export class CommentFormComponent {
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
