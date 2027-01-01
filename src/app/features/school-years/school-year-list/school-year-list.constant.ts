// The value is read as midnight UTC, so it has to be shown in UTC to keep its day. Not Angular's
// `formatDate`, which would add 11 kB to the initial bundle.
export const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});
