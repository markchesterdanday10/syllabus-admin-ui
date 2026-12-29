import { formatDate, formatDateTime } from './format';

describe('formatting timestamps', () => {
  // Built from local time, so that the expectation holds in every time zone.
  const timestamp = new Date(2026, 7, 1, 14, 5).toISOString();

  it('shows the day', () => {
    expect(formatDate(timestamp)).toBe('Aug 1, 2026');
  });

  it('shows the day and time', () => {
    expect(formatDateTime(timestamp)).toBe('Aug 1, 2026, 2:05 PM');
  });
});
