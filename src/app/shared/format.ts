import { dateFormat, dateTimeFormat } from './format.constant';

/** "Aug 1, 2026", in the user's time zone. For timestamps, not for calendar dates. */
export function formatDate(timestamp: string): string {
  return dateFormat.format(new Date(timestamp));
}

/** "Aug 1, 2026, 2:05 PM", in the user's time zone. */
export function formatDateTime(timestamp: string): string {
  // Newer browsers put a narrow no-break space before AM and PM.
  return dateTimeFormat.format(new Date(timestamp)).replaceAll('\u202F', ' ');
}
