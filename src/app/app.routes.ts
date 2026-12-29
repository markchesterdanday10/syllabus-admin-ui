import { inject } from '@angular/core';
import { Route, Routes } from '@angular/router';
import { homePath, REVIEWER_ROLES } from './core/auth/access';
import { roleGuard, signedInGuard, signedOutGuard } from './core/auth/auth.guards';
import { AuthService } from './core/auth/auth.service';

/** A page that is not built yet. */
function placeholder(path: string, title: string): Route {
  return {
    path,
    title,
    data: { heading: title },
    loadComponent: () => import('./features/placeholder/placeholder').then((m) => m.Placeholder),
  };
}

/** Redirects are resolved before guards run, so this has to wait for the session itself. */
async function redirectHome(): Promise<string> {
  const auth = inject(AuthService);
  await auth.loadSession();
  const user = auth.user();
  return user ? homePath(user.role) : '/login';
}

export const routes: Routes = [
  {
    path: '',
    canActivate: [signedInGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: redirectHome,
      },
      {
        path: '',
        canActivate: [roleGuard(REVIEWER_ROLES)],
        children: [
          placeholder('dashboard', 'Dashboard'),
          {
            path: 'syllabi',
            loadChildren: () =>
              import('./features/syllabi/syllabi.routes').then((m) => m.SYLLABI_ROUTES),
          },
          {
            path: 'school-years',
            loadChildren: () =>
              import('./features/school-years/school-years.routes').then(
                (m) => m.SCHOOL_YEAR_ROUTES,
              ),
          },
          {
            path: 'subjects',
            loadChildren: () =>
              import('./features/subjects/subjects.routes').then((m) => m.SUBJECT_ROUTES),
          },
          {
            path: 'faculty',
            loadChildren: () =>
              import('./features/faculty/faculty.routes').then((m) => m.FACULTY_ROUTES),
          },
        ],
      },
      {
        path: 'my-files',
        loadChildren: () =>
          import('./features/syllabi/syllabi.routes').then((m) => m.MY_FILES_ROUTES),
      },
      {
        path: 'account',
        title: 'Account',
        loadComponent: () => import('./features/account/account').then((m) => m.Account),
      },
    ],
  },
  {
    path: '',
    canActivate: [signedOutGuard],
    loadComponent: () => import('./features/auth/auth-layout').then((m) => m.AuthLayout),
    children: [
      {
        path: 'login',
        title: 'Log in',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
      },
      {
        path: 'signup',
        title: 'Sign up',
        loadComponent: () => import('./features/auth/signup/signup').then((m) => m.Signup),
      },
      {
        path: 'forgot-password',
        title: 'Forgot password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
      },
      {
        path: 'reset-password',
        title: 'Reset password',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
