import { HttpErrorResponse } from '@angular/common/http';
import { API_ERROR_CODES, ApiErrorBody } from '../models';

const UNREACHABLE: ApiErrorBody = {
  code: 'internal-error',
  message: 'Could not reach the server. Check your connection and try again.',
};

const UNKNOWN: ApiErrorBody = {
  code: 'internal-error',
  message: 'Something went wrong. Please try again.',
};

/** Turns anything thrown by an API call into an `ApiErrorBody` that is safe to show. */
export function toApiError(error: unknown): ApiErrorBody {
  if (!(error instanceof HttpErrorResponse)) {
    return UNKNOWN;
  }
  if (error.status === 0) {
    return UNREACHABLE;
  }
  return isApiErrorBody(error.error) ? error.error : UNKNOWN;
}

// A proxy or a crashed server can answer with something other than the API's own error body.
function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== 'object' || body === null) {
    return false;
  }
  const { code, message } = body as Partial<ApiErrorBody>;
  return API_ERROR_CODES.some((known) => known === code) && typeof message === 'string';
}
