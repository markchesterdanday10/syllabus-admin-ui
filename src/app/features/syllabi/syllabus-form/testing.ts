import { FormPage } from '../../../shared/forms/testing';

// Test support. Only imported by specs.

/** What a select offers. Opens it. */
export async function optionsOf(page: FormPage<unknown>, label: string): Promise<string[]> {
  await page.settle();
  inField(page, label, '.mat-mdc-select-trigger').click();
  await page.settle();
  // Options open in an overlay, outside the page.
  return [...document.querySelectorAll('mat-option')].map(({ textContent }) => textContent.trim());
}

export function fileNote(page: FormPage<unknown>): string | undefined {
  return page.element.querySelector('.file p')?.textContent.trim().replace(/\s+/g, ' ');
}

/** Where the links with this text lead. */
export function linksNamed(page: FormPage<unknown>, text: string): (string | null)[] {
  return [...page.element.querySelectorAll('a')]
    .filter(({ textContent }) => textContent.includes(text))
    .map((link) => link.getAttribute('href'));
}

function inField<E extends HTMLElement>(
  page: FormPage<unknown>,
  label: string,
  selector: string,
): E {
  const element = [...page.element.querySelectorAll('mat-form-field')]
    .find((field) => field.querySelector('mat-label')?.textContent.trim() === label)
    ?.querySelector<E>(selector);
  if (!element) {
    throw new Error(`There is no field "${label}" with ${selector}.`);
  }
  return element;
}
