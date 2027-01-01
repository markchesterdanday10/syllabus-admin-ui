// Not Angular's `formatDate`, which would add 11 kB to the initial bundle.
export const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
export const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});
