import { ApiErrorBody } from '../app/core/models';

/** Thrown anywhere in a handler; `route` turns it into the response. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody,
  ) {
    super(body.message);
  }
}

export const unauthenticated = () =>
  new ApiError(401, { code: 'unauthenticated', message: 'Sign in to continue.' });

export const invalidCredentials = () =>
  new ApiError(401, { code: 'invalid-credentials', message: 'Incorrect email or password.' });

export const forbidden = () =>
  new ApiError(403, { code: 'forbidden', message: 'You do not have permission to do this.' });

export const notFound = (what: string) =>
  new ApiError(404, { code: 'not-found', message: `${what} not found.` });

/** `fieldErrors` is left out when the conflict is not about a request field, such as a delete. */
export const conflict = (message: string, fieldErrors?: Record<string, string>) =>
  new ApiError(409, { code: 'conflict', message, ...(fieldErrors && { fieldErrors }) });

export const tooManyRequests = () =>
  new ApiError(429, {
    code: 'too-many-requests',
    message: 'Too many attempts. Try again in 15 minutes.',
  });

export const validationFailed = (
  fieldErrors: Record<string, string>,
  message = 'Some values are not valid.',
) => new ApiError(422, { code: 'validation-failed', message, fieldErrors });
