import { Routes } from '@angular/router';

export const SUBJECT_ROUTES: Routes = [
  {
    path: ':id',
    title: 'Subject',
    loadComponent: () => import('./subject-detail/subject-detail').then((m) => m.SubjectDetail),
  },
];
