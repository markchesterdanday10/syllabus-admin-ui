import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models';
import { homePath } from './access';
import { AuthService } from './auth.service';
import { loginUrlTree } from './return-url';

// These decide what the app shows. The API enforces the same rules on the data itself.

export const signedInGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.loadSession();
  return auth.user() ? true : loginUrlTree(router, state.url);
};

/** For login, signup and password reset, which make no sense when already signed in. */
export const signedOutGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.loadSession();
  const user = auth.user();
  return user ? router.parseUrl(homePath(user.role)) : true;
};

/** Use below a route that has `signedInGuard`. */
export function roleGuard(roles: readonly Role[]): CanActivateFn {
  return () => {
    const user = inject(AuthService).user();
    const router = inject(Router);
    if (!user) {
      return router.parseUrl('/login');
    }
    return roles.includes(user.role) ? true : router.parseUrl(homePath(user.role));
  };
}
