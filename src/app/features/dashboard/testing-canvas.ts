import { afterEach, beforeEach, vi } from 'vitest';

// Test support. Only imported by specs.

/** Gives Chart.js a canvas that accepts every drawing call. The test browser has none. */
export function stubCanvas(): void {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = () => undefined;
        unobserve = () => undefined;
        disconnect = () => undefined;
      },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(contextOf as never);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
}

function contextOf(this: HTMLCanvasElement): object {
  const known: object = { canvas: this, measureText: () => ({ width: 10 }) };
  return new Proxy(known, {
    get: (target, key): unknown => Reflect.get(target, key) ?? (() => undefined),
  });
}
