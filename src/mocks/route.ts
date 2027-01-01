import { delay, http, HttpHandler, HttpResponse, JsonBodyType } from 'msw';
import { ApiErrorBody } from '../app/core/models';
import { SESSION_COOKIE } from '../app/shared/constant/session.constant';
import { ApiError, validationFailed } from './errors';

export interface RouteContext {
  /** The `:id` path segment; empty for routes without one. */
  id: string;
  query: URLSearchParams;
  /** From the cookie of this request. `requireUser` and `requireRole` find out who it is. */
  sessionUserId: string | undefined;
  /** Read after the permission checks, so their errors come first. */
  readBody: () => Promise<Record<string, unknown>>;
}

let latencyMs = 0;

/** Off by default so tests and the server stay fast; the browser turns it on. */
export function setLatency(milliseconds: number): void {
  latencyMs = milliseconds;
}

/** `path` is relative to `/api`. The leading wildcard matches any origin. */
export function route(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  path: string,
  resolve: (context: RouteContext) => Response | Promise<Response>,
): HttpHandler {
  return http[method](`*/api${path}`, async ({ request, params, cookies }) => {
    if (latencyMs > 0) {
      await delay(latencyMs);
    }
    try {
      return await resolve({
        id: String(params['id'] ?? ''),
        query: new URL(request.url).searchParams,
        sessionUserId: cookies[SESSION_COOKIE],
        readBody: () => readJsonObject(request),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        return json<ApiErrorBody>(error.body, error.status);
      }
      console.error('[mock API]', error);
      return json<ApiErrorBody>(
        { code: 'internal-error', message: 'Something went wrong. Try again.' },
        500,
      );
    }
  });
}

export function json<T extends JsonBodyType>(body: T, status = 200): Response {
  return HttpResponse.json<JsonBodyType>(body, { status });
}

export function noContent(): Response {
  return new HttpResponse(null, { status: 204 });
}

async function readJsonObject(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = undefined;
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw validationFailed({}, 'The request body must be a JSON object.');
  }
  return body as Record<string, unknown>;
}
