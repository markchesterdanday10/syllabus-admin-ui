import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { loginUrlTree } from '../auth/return-url';
import { NotifyService } from '../notify/notify.service';
import { toApiError } from './api-error';

/** Sends the user to the login page when the server ends a session they were using. */
export const sessionExpiredInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotifyService);

  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        // Checking for a user means only the first of several failed requests gets here.
        if (auth.user() && toApiError(error).code === 'unauthenticated') {
          auth.clearSession();
          notify.error('Your session has ended. Please log in again.');
          void router.navigateByUrl(loginUrlTree(router, router.url));
        }
      },
    }),
  );
};
