import { UnhandledFrameHandle } from 'msw';

/**
 * Lets pages, scripts and other assets through silently, and fails any `/api` request that has no
 * handler. Without this the dev server would answer it with index.html and a 200.
 */
export const onUnhandledFrame: UnhandledFrameHandle = ({ frame, defaults }) => {
  const request = requestOf(frame.data);
  if (!request || !isApiUrl(request.url)) {
    return;
  }
  defaults.error();
  // `defaults.error` only logs; throwing is what makes the request itself fail.
  throw noHandlerFor(request);
};

export function isApiUrl(url: string): boolean {
  return /^\/api(\/|$)/.test(new URL(url).pathname);
}

export function noHandlerFor({ method, url }: Request): Error {
  return new Error(`The mock API has no handler for ${method} ${url}`);
}

/** WebSocket frames, such as the dev server's live reload, have no request. */
function requestOf(data: unknown): Request | undefined {
  return typeof data === 'object' &&
    data !== null &&
    'request' in data &&
    data.request instanceof Request
    ? data.request
    : undefined;
}
