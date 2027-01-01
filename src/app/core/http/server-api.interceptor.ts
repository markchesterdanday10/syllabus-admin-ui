import { HttpInterceptorFn } from '@angular/common/http';
import { InjectionToken, REQUEST, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SESSION_COOKIE } from '../../shared/constant/session.constant';
import { readCookie } from './cookies';
import { SERVER_REQUEST_TIMEOUT_MS } from './server-api.interceptor.constant';

/** Where the server that renders the pages reaches the API. */
export const API_ORIGIN = new InjectionToken<string>('API_ORIGIN');

/**
 * Asks the API as the visitor whose page is being rendered. Only for the server: a browser sends the
 * cookie by itself. The address is a fixed setting, because anyone can make up the host of a request
 * and would otherwise receive the session.
 */
export const serverApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${environment.apiUrl}/`)) {
    return next(request);
  }
  const session = readCookie(inject(REQUEST)?.headers.get('cookie') ?? null, SESSION_COOKIE);
  return next(
    request.clone({
      url: inject(API_ORIGIN) + request.url,
      setHeaders: session ? { Cookie: `${SESSION_COOKIE}=${session}` } : {},
      timeout: SERVER_REQUEST_TIMEOUT_MS,
    }),
  );
};
