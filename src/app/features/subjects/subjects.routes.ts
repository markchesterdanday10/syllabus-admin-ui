import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

export const SUBJECT_ROUTES: Routes = [
  {
    path: '',
    title: 'Subjects',
    loadComponent: () =>
      import('./subject-list/subject-list.component').then((m) => m.SubjectListComponent),
  },
  {
    path: 'new',
    title: 'Add subject',
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./subject-new/subject-new.component').then((m) => m.SubjectNewComponent),
  },
  {
    path: ':id',
    title: 'Subject',
    loadComponent: () =>
      import('./subject-detail/subject-detail.component').then((m) => m.SubjectDetailComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit subject',
    data: { parentTitle: 'Subject' },
    canActivate: [roleGuard(['administrator'])],
    loadComponent: () =>
      import('./subject-edit/subject-edit.component').then((m) => m.SubjectEditComponent),
  },
];
