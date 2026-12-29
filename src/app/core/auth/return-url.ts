import { Router, UrlTree } from '@angular/router';

/** The login page, remembering the page to come back to. */
export function loginUrlTree(router: Router, returnUrl: string): UrlTree {
  return router.createUrlTree(['/login'], {
    queryParams: returnUrl === '/' ? {} : { returnUrl },
  });
}

/**
 * Accepts only a path inside this app, since anyone can edit the address or craft a link. A
 * repeated query parameter arrives as an array, whatever its declared type.
 */
export function safeReturnUrl(returnUrl: unknown): string | null {
  return typeof returnUrl === 'string' && /^\/(?![/\\])/.test(returnUrl) ? returnUrl : null;
}
