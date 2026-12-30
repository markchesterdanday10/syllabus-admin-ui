// Runs before each spec file. jsdom has no layout, so it leaves out scrolling. Spartan's select scrolls
// to the chosen option when it opens.
Element.prototype.scrollIntoView = () => undefined;
