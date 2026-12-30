import { validationFailed } from './errors';

type Parsed<T> = { value: T } | { error: string };
export type Parser<T> = (raw: unknown) => Parsed<T>;
type Parsers<T> = { [K in keyof T]-?: Parser<Exclude<T[K], undefined>> };

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;
const MAX_CREDIT_UNITS = 12;
const MAX_EMAIL_LENGTH = 254;

export const LIMITS = {
  title: 200,
  description: 5000,
  name: 120,
  employeeId: 40,
  courseCode: 20,
  comment: 2000,
} as const;

/** Every field is required. Unknown fields are ignored. */
export function parseBody<T extends object>(body: Record<string, unknown>, parsers: Parsers<T>): T {
  return parseFields<T>(body, parsers, Object.keys(parsers)) as T;
}

/** Only the supplied fields are checked, and at least one known field is needed. */
export function parsePatch<T extends object>(
  body: Record<string, unknown>,
  parsers: Parsers<T>,
): Partial<T> {
  const supplied = Object.keys(parsers).filter((field) => Object.hasOwn(body, field));
  if (supplied.length === 0) {
    throw validationFailed({}, 'Provide at least one field to change.');
  }
  return parseFields<T>(body, parsers, supplied);
}

function parseFields<T extends object>(
  body: Record<string, unknown>,
  parsers: Parsers<T>,
  fields: string[],
): Partial<T> {
  const values: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const result = parsers[field as keyof T](body[field]);
    if ('error' in result) {
      errors[field] = result.error;
    } else {
      values[field] = result.value;
    }
  }
  if (Object.keys(errors).length > 0) {
    throw validationFailed(errors);
  }
  return values as Partial<T>;
}

export const text =
  (maxLength: number): Parser<string> =>
  (raw) => {
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (value === '') {
      return { error: 'This field is required.' };
    }
    return value.length > maxLength ? { error: `Use at most ${maxLength} characters.` } : { value };
  };

export const email: Parser<string> = (raw) => {
  const value = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return value.length <= MAX_EMAIL_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? { value }
    : { error: 'Enter a valid email address.' };
};

export const newPassword: Parser<string> = (raw) =>
  typeof raw === 'string' && raw.length >= MIN_PASSWORD_LENGTH && raw.length <= MAX_PASSWORD_LENGTH
    ? { value: raw }
    : { error: `Use ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.` };

/** A password to compare with the stored one, so length rules do not apply. */
export const existingPassword: Parser<string> = (raw) =>
  typeof raw === 'string' && raw !== '' ? { value: raw } : { error: 'This field is required.' };

export const oneOf =
  <T extends string>(allowed: readonly T[]): Parser<T> =>
  (raw) => {
    const value = allowed.find((option) => option === raw);
    return value === undefined ? { error: `Use one of: ${allowed.join(', ')}.` } : { value };
  };

export const creditUnits: Parser<number> = (raw) =>
  typeof raw === 'number' && raw > 0 && raw <= MAX_CREDIT_UNITS && Number.isInteger(raw * 2)
    ? { value: raw }
    : { error: `Use a number from 0.5 to ${MAX_CREDIT_UNITS} in steps of 0.5.` };

export const calendarDate: Parser<string> = (raw) => {
  const value = typeof raw === 'string' ? raw.trim() : '';
  return isCalendarDate(value) ? { value } : { error: 'Enter a valid date as YYYY-MM-DD.' };
};

/** The round trip rejects dates that would roll over, such as 2026-02-30. */
function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
