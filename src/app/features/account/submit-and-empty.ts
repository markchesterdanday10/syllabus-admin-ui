import { FieldTree } from '@angular/forms/signals';
import { submitForm } from '../../shared/forms/submit-form';

/** `submitForm` for a form that `empty` clears once `action` succeeded. */
export async function submitAndEmpty<T extends object>(
  event: SubmitEvent,
  form: FieldTree<T>,
  action: () => Promise<void>,
  onError: (error: unknown) => void,
  empty: () => void,
): Promise<void> {
  let succeeded = false;
  await submitForm(
    form,
    async () => {
      await action();
      succeeded = true;
    },
    onError,
  );
  if (succeeded) {
    // After Enter the focus is still in a field, which would show an error once left empty.
    if ((event.target as HTMLFormElement).contains(document.activeElement)) {
      event.submitter?.focus();
    }
    empty();
  }
}
