import { formatFileSize } from './file-size';

describe('formatFileSize', () => {
  it.each([
    [0, '0 bytes'],
    [1, '1 byte'],
    [999, '999 bytes'],
    [1000, '1 kB'],
    [184_320, '184.3 kB'],
    [999_949, '999.9 kB'],
    [999_950, '1 MB'],
    [2_500_000, '2.5 MB'],
    [3_000_000_000_000, '3,000 GB'],
  ])('shows %d bytes as %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});
