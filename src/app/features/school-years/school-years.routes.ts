import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const SCHOOL_YEAR_ROUTES: Routes = [
  {
    path: '',
    title: 'School years',
    loadComponent: () =>
      import('./school-year-list/school-year-list.component').then(
        (m) => m.SchoolYearListComponent,
      ),
  },
  {
    path: 'new',
    title: 'Add school year',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./school-year-new/school-year-new.component').then((m) => m.SchoolYearNewComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit school year',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./school-year-edit/school-year-edit.component').then(
        (m) => m.SchoolYearEditComponent,
      ),
  },
];
