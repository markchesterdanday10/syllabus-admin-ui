// Runs before each spec file. jsdom has no layout, so it leaves out scrolling and changes of size.
// Spartan's select needs both when it opens.
Element.prototype.scrollIntoView = () => undefined;

globalThis.ResizeObserver ??= class implements ResizeObserver {
  readonly observe = () => undefined;
  readonly unobserve = () => undefined;
  readonly disconnect = () => undefined;
};
