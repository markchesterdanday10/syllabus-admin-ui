import { initials } from './initials';

describe('initials', () => {
  it.each([
    ['Juan Cruz', 'JC'],
    ['Maria Clara Dela Cruz', 'MC'],
    ['Madonna', 'M'],
    ['  juan   cruz  ', 'JC'],
    ['Juan Cruz, Jr.', 'JC'],
    ['Juan Cruz, Jr., MSIT', 'JC'],
    ['Juan Cruz , MSIT', 'JC'],
    ['Juan Cruz Jr.', 'JC'],
    ['Juan Cruz III', 'JC'],
    ['Madonna, MSIT', 'M'],
    ['Ñino (Bong) Íñigo', 'ÑÍ'],
    ['Juan Cruz -', 'JC'],
    ['', ''],
    ['   ', ''],
  ])('turns "%s" into "%s"', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
