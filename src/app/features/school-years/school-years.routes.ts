import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const SCHOOL_YEAR_ROUTES: Routes = [
  {
    path: '',
    title: 'School years',
    loadComponent: () =>
      import('./school-year-list/school-year-list').then((m) => m.SchoolYearList),
  },
  {
    path: 'new',
    title: 'Add school year',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () => import('./school-year-new/school-year-new').then((m) => m.SchoolYearNew),
  },
  {
    path: ':id/edit',
    title: 'Edit school year',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./school-year-edit/school-year-edit').then((m) => m.SchoolYearEdit),
  },
];
