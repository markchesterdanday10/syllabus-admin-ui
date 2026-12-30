// Test support that finds things the way a user does: by role and name, not by the tags and classes of
// a component library. Only imported by specs.

/** The button with this name, or undefined. */
export function findButton(root: ParentNode, name: string): HTMLButtonElement | undefined {
  return [...root.querySelectorAll('button')].find((button) => nameOf(button) === name);
}

/** Clicks the button with this name, and fails when there is none. */
export function press(root: ParentNode, name: string): void {
  const button = findButton(root, name);
  if (!button) {
    throw new Error(`There is no button "${name}".`);
  }
  button.click();
}

/** The open question, or null. It opens outside the page. */
export function findDialog(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role=alertdialog]');
}

/** The open question. The dialog is loaded when it is needed: `await vi.waitFor(openDialog)`. */
export function openDialog(): HTMLElement {
  const dialog = findDialog();
  if (!dialog) {
    throw new Error('No dialog is open.');
  }
  return dialog;
}

/** What a screen reader calls an element. */
export function nameOf(element: Element): string {
  return element.getAttribute('aria-label') ?? textOf(element);
}

/** The text of an element, without what is hidden from screen readers, such as icons. */
export function textOf(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden=true]').forEach((hidden) => {
    hidden.remove();
  });
  return copy.textContent.trim().replace(/\s+/g, ' ');
}
