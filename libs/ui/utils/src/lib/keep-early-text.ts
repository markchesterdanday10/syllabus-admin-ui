import { afterNextRender, ElementRef, inject } from '@angular/core';

/**
 * Keeps what someone typed into a field that the server rendered, before the app was ready. A form
 * starts by writing its own value into the field, which would erase it. Call it in the constructor
 * of a directive on the field, because that runs just before the form does.
 */
export function keepEarlyText(): void {
  const field =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;
  const typed = field.value;
  // The default is what the server wrote, or nothing for a field that the browser creates.
  if (typed === field.defaultValue) return;

  afterNextRender(() => {
    if (field.value !== typed) {
      field.value = typed;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}
