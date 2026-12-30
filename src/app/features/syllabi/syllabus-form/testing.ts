import { FormPage } from '../../../shared/forms/testing';
import { nameOf, textOf } from '../../../shared/testing';

// Test support. Only imported by specs.

/** What the form says about the file, below its heading. */
export function fileNote(page: FormPage<unknown>): string | undefined {
  const note = page.element.querySelector('[aria-labelledby=syllabus-file] p');
  return note ? textOf(note) : undefined;
}

/** Where the links with this name lead. */
export function linksNamed(page: FormPage<unknown>, name: string): (string | null)[] {
  return [...page.element.querySelectorAll('a')]
    .filter((link) => nameOf(link) === name)
    .map((link) => link.getAttribute('href'));
}
