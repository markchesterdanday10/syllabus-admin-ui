const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte'];

/** "184.3 kB". Units are steps of 1,000, which is what these unit names mean. */
export function formatFileSize(bytes: number): string {
  let size = bytes;
  let unit = 0;
  // Compared after rounding, so that 999,999 bytes are "1 MB" and not "1,000 kB".
  while (roundToTenth(size) >= 1000 && unit < UNITS.length - 1) {
    size /= 1000;
    unit += 1;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'unit',
    unit: UNITS[unit],
    unitDisplay: unit === 0 ? 'long' : 'short',
  }).format(roundToTenth(size));
}

function roundToTenth(size: number): number {
  return Math.round(size * 10) / 10;
}
