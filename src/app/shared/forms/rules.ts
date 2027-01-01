import { SchemaPath, email, required, validate } from '@angular/forms/signals';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../constant/password.constant';

// Validation rules that match the limits in docs/openapi.yaml. Lengths are checked with `validate`
// because `maxLength` also sets the native attribute, which silently cuts off a pasted value.

/** Required text. The API trims it, so spaces alone do not count. */
export function requiredText(path: SchemaPath<string>, message: string, maxLength: number): void {
  required(path, { message });
  validate(path, ({ value }) => {
    const text = value();
    if (text !== '' && text.trim() === '') {
      return { kind: 'required', message };
    }
    return text.trim().length > maxLength
      ? { kind: 'maxLength', message: `Use at most ${maxLength} characters.` }
      : undefined;
  });
}

export function requiredEmail(path: SchemaPath<string>): void {
  required(path, { message: 'Enter your email address.' });
  email(path, { message: 'Enter a valid email address, such as name@example.com.' });
}

export function newPassword(path: SchemaPath<string>): void {
  required(path, { message: 'Enter a password.' });
  validate(path, ({ value }) => {
    const { length } = value();
    if (length > 0 && length < MIN_PASSWORD_LENGTH) {
      return { kind: 'minLength', message: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
    }
    return length > MAX_PASSWORD_LENGTH
      ? { kind: 'maxLength', message: `Use at most ${MAX_PASSWORD_LENGTH} characters.` }
      : undefined;
  });
}

export function passwordConfirmation(path: SchemaPath<string>, password: SchemaPath<string>): void {
  required(path, { message: 'Enter the password again.' });
  validate(path, ({ value, valueOf }) =>
    value() !== '' && value() !== valueOf(password)
      ? { kind: 'mismatch', message: 'The passwords do not match.' }
      : undefined,
  );
}
