import { UnhandledFrameHandle } from 'msw';

/**
 * Lets pages, scripts and other assets through silently, and fails any `/api` request that has no
 * handler. Without this the dev server would answer it with index.html and a 200.
 */
export const onUnhandledFrame: UnhandledFrameHandle = ({ frame, defaults }) => {
  const request = requestOf(frame.data);
  if (!request || !/^\/api(\/|$)/.test(new URL(request.url).pathname)) {
    return;
  }
  defaults.error();
  // `defaults.error` only logs; throwing is what makes the request itself fail.
  throw new Error(`The mock API has no handler for ${request.method} ${request.url}`);
};

/** WebSocket frames, such as the dev server's live reload, have no request. */
function requestOf(data: unknown): Request | undefined {
  return typeof data === 'object' &&
    data !== null &&
    'request' in data &&
    data.request instanceof Request
    ? data.request
    : undefined;
}
