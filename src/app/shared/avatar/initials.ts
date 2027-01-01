import { GENERATIONAL_SUFFIX } from './initials.constant';

/** First letters of the first and last names. Empty when the name has no letters. */
export function initials(name: string): string {
  // Anything after a comma is a suffix or a degree: "Juan Dela Cruz, Jr., MSIT".
  const [fullName] = name.split(',');
  const words = fullName.split(/\s+/).filter((word) => /\p{L}/u.test(word));
  if (words.length > 1 && GENERATIONAL_SUFFIX.test(words[words.length - 1])) {
    words.pop();
  }
  const used = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return used.map((word) => /\p{L}/u.exec(word)?.[0].toUpperCase() ?? '').join('');
}
