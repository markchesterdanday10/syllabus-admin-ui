import { HttpErrorResponse } from '@angular/common/http';
import { toApiError } from './api-error';

describe('toApiError', () => {
  it("keeps the API's own error body", () => {
    const body = { code: 'conflict', message: 'Taken.', fieldErrors: { email: 'Taken.' } };

    expect(toApiError(new HttpErrorResponse({ status: 409, error: body }))).toEqual(body);
  });

  it('explains when the server cannot be reached', () => {
    const error = new HttpErrorResponse({ status: 0, error: new TypeError('Failed to fetch') });

    expect(toApiError(error).message).toContain('Could not reach the server');
  });

  it.each([
    ['an HTML error page', new HttpErrorResponse({ status: 502, error: '<html>secret</html>' })],
    ['an unknown code', new HttpErrorResponse({ status: 500, error: { code: 'x', message: 'y' } })],
    ['no body', new HttpErrorResponse({ status: 500, error: null })],
    ['an error that is not from HTTP', new Error('internal detail')],
  ])('uses a general message for %s', (_name, error) => {
    expect(toApiError(error)).toEqual({
      code: 'internal-error',
      message: 'Something went wrong. Please try again.',
    });
  });
});
