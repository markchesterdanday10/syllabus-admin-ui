import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { homePath } from './core/auth/access';
import { roleGuard, signedInGuard, signedOutGuard } from './core/auth/auth.guards';
import { AuthService } from './core/auth/auth.service';
import { REVIEWER_ROLES } from './shared/constant/role.constant';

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
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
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
          {
            path: 'dashboard',
            title: 'Dashboard',
            loadComponent: () =>
              import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
          },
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
        loadComponent: () =>
          import('./features/account/account.component').then((m) => m.AccountComponent),
      },
    ],
  },
  {
    path: '',
    canActivate: [signedOutGuard],
    loadComponent: () =>
      import('./features/auth/auth-layout/auth-layout.component').then(
        (m) => m.AuthLayoutComponent,
      ),
    children: [
      {
        path: 'login',
        title: 'Log in',
        loadComponent: () =>
          import('./features/auth/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'signup',
        title: 'Sign up',
        loadComponent: () =>
          import('./features/auth/signup/signup.component').then((m) => m.SignupComponent),
      },
      {
        path: 'forgot-password',
        title: 'Forgot password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
      {
        path: 'reset-password',
        title: 'Reset password',
        loadComponent: () =>
          import('./features/auth/reset-password/reset-password.component').then(
            (m) => m.ResetPasswordComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
