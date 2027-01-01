import { ApiErrorBody } from '../models';

export const UNREACHABLE: ApiErrorBody = {
  code: 'internal-error',
  message: 'Could not reach the server. Check your connection and try again.',
};

export const UNKNOWN: ApiErrorBody = {
  code: 'internal-error',
  message: 'Something went wrong. Please try again.',
};
