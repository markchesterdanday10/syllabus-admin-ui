import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const FACULTY_ROUTES: Routes = [
  {
    path: '',
    title: 'Faculty',
    loadComponent: () =>
      import('./faculty-list/faculty-list.component').then((m) => m.FacultyListComponent),
  },
  {
    path: ':id',
    title: 'Faculty member',
    loadComponent: () =>
      import('./faculty-detail/faculty-detail.component').then((m) => m.FacultyDetailComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit faculty member',
    data: { parentTitle: 'Faculty member' },
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./faculty-edit/faculty-edit.component').then((m) => m.FacultyEditComponent),
  },
];
