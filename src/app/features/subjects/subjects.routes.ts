import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const SUBJECT_ROUTES: Routes = [
  {
    path: '',
    title: 'Subjects',
    loadComponent: () => import('./subject-list/subject-list').then((m) => m.SubjectList),
  },
  {
    path: 'new',
    title: 'Add subject',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () => import('./subject-new/subject-new').then((m) => m.SubjectNew),
  },
  {
    path: ':id',
    title: 'Subject',
    loadComponent: () => import('./subject-detail/subject-detail').then((m) => m.SubjectDetail),
  },
  {
    path: ':id/edit',
    title: 'Edit subject',
    data: { parentTitle: 'Subject' },
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () => import('./subject-edit/subject-edit').then((m) => m.SubjectEdit),
  },
];
