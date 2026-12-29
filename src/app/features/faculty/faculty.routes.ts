import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const FACULTY_ROUTES: Routes = [
  {
    path: '',
    title: 'Faculty',
    loadComponent: () => import('./faculty-list/faculty-list').then((m) => m.FacultyList),
  },
  {
    path: ':id',
    title: 'Faculty member',
    data: { heading: 'Faculty member' },
    loadComponent: () => import('../placeholder/placeholder').then((m) => m.Placeholder),
  },
  {
    path: ':id/edit',
    title: 'Edit faculty member',
    data: { heading: 'Edit faculty member' },
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () => import('../placeholder/placeholder').then((m) => m.Placeholder),
  },
];
