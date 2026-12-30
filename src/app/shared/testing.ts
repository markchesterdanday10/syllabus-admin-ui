// Test support that finds things the way a user does: by role and name, not by the tags and classes of
// a component library. Only imported by specs.

/** The text of an element, without what is hidden from screen readers, such as icons. */
export function textOf(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden=true]').forEach((hidden) => {
    hidden.remove();
  });
  return copy.textContent.trim().replace(/\s+/g, ' ');
}
