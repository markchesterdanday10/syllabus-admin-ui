import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach, expect } from 'vitest';
import { ApiErrorBody, ApiErrorCode } from '../app/core/models';
import { resetDb } from './db';
import { handlers } from './handlers';
import { SEED_IDS } from './seed';
import { endSession, startSession } from './session';
import { onUnhandledFrame } from './unhandled';

/** Spec helpers. Only specs may import this file. */

const BASE_URL = 'http://localhost/api';

export interface ApiResult<T> {
  status: number;
  body: T;
}

/** Starts the mock for the current spec file, with fresh data and no session before each test. */
export function useMockApi(): void {
  const server = setupServer(...handlers);
  beforeAll(() => server.listen({ onUnhandledFrame }));
  beforeEach(() => {
    resetDb();
    endSession();
  });
  afterAll(() => server.close());
}

export function signInAs(who: keyof typeof SEED_IDS | { id: string }): void {
  startSession(typeof who === 'string' ? SEED_IDS[who] : who.id);
}

export async function call<T = undefined>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      // A browser does this by itself.
      Cookie: document.cookie,
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const content = await response.text();
  return { status: response.status, body: (content ? JSON.parse(content) : undefined) as T };
}

/** Checks the status, the code and exactly which fields are reported. */
export async function expectError(
  result: Promise<ApiResult<unknown>>,
  status: number,
  code: ApiErrorCode,
  fields: string[] = [],
): Promise<void> {
  const { status: actualStatus, body } = await result;
  const error = body as ApiErrorBody;
  expect({
    status: actualStatus,
    code: error.code,
    fields: Object.keys(error.fieldErrors ?? {}).sort(),
  }).toEqual({ status, code, fields: [...fields].sort() });
  expect(error.message).toBeTruthy();
}
