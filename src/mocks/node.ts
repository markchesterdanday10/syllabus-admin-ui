import { getResponse } from 'msw';
import { handlers } from './handlers';
import { isApiUrl, noHandlerFor } from './unhandled';

type MockFetch = typeof fetch & { answer: (request: Request) => Promise<Response> };

/**
 * Answers the `/api` requests that the server makes while it renders a page. Its data stays as it
 * was seeded, because changes only happen in the browser. Who is signed in comes from the `Cookie`
 * header of each request.
 *
 * Safe to call for every page. After a rebuild the dev server loads this file again in the same
 * process, and the `fetch` that is already in place then gets the new handlers.
 */
export function startServerMockApi(): void {
  const current = globalThis.fetch;
  if (isMockFetch(current)) {
    current.answer = answer;
    return;
  }
  const mockFetch: MockFetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) =>
      isApiUrl(input instanceof Request ? input.url : String(input))
        ? mockFetch.answer(new Request(input, init))
        : current(input, init),
    { answer },
  );
  globalThis.fetch = mockFetch;
}

async function answer(request: Request): Promise<Response> {
  const response = await getResponse(handlers, request);
  if (!response) {
    throw noHandlerFor(request);
  }
  return response;
}

function isMockFetch(candidate: typeof fetch): candidate is MockFetch {
  return 'answer' in candidate;
}
