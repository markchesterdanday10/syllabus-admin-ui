import { FieldTree, submit } from '@angular/forms/signals';
import { toApiError } from '../../core/http/api-error';

/**
 * Runs `action` when the form is valid and no earlier submit is still running.
 *
 * When the API rejects a field, its message goes on that field, where signal forms drops it as soon
 * as the value changes. Any other error goes to `onError`. If the form ends up invalid, focus moves
 * to the first field that needs attention.
 */
export async function submitForm<T extends object>(
  form: FieldTree<T>,
  action: () => Promise<void>,
  onError: (error: unknown) => void,
): Promise<void> {
  await submit(form, async () => {
    try {
      await action();
      return [];
    } catch (error) {
      const fieldErrors = toFieldErrors(form, error);
      if (fieldErrors.length === 0) {
        onError(error);
      }
      return fieldErrors;
    }
  });
  // The summary follows the order of the fields on the page.
  form().errorSummary().at(0)?.fieldTree().focusBoundControl();
}

function toFieldErrors<T extends object>(form: FieldTree<T>, error: unknown) {
  const fields = form as unknown as Record<string, FieldTree<unknown>>;
  return Object.entries(toApiError(error).fieldErrors ?? {})
    .filter(([name]) => Object.hasOwn(form().value(), name))
    .map(([name, message]) => ({ kind: 'server', message, fieldTree: fields[name] }));
}
