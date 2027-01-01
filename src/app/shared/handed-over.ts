import { StateKey, TransferState, afterNextRender, inject } from '@angular/core';

/**
 * The `id` for a `resource()` that loads part of a page. The server hands over what it loaded under
 * this name, so the browser starts with it instead of loading again. Use a name once per page.
 *
 * It counts for the first render only. Angular keeps it until the whole app is idle, and another
 * page with the same name, or the same one after a change, would show it by mistake.
 */
export function handedOver(name: string): string {
  const state = inject(TransferState);
  // Never runs on the server, which still has to send it.
  afterNextRender(() => state.remove(name as StateKey<unknown>));
  return name;
}
