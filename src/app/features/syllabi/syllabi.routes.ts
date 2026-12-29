import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

/** Not built yet. */
const placeholder = () => import('../placeholder/placeholder').then((m) => m.Placeholder);

const SYLLABUS_PAGES: Routes = [
  {
    path: ':id',
    title: 'Syllabus',
    data: { heading: 'Syllabus' },
    loadComponent: placeholder,
  },
  {
    path: ':id/edit',
    title: 'Edit syllabus',
    loadComponent: () => import('./syllabus-edit/syllabus-edit').then((m) => m.SyllabusEdit),
  },
];

// Both areas show the same pages of a syllabus. `areaPath` and `areaName` reach them as inputs, for
// the links back.

/** Every syllabus, for reviewers. */
export const SYLLABI_ROUTES: Routes = [
  {
    path: '',
    data: { areaPath: '/syllabi', areaName: 'Syllabi' },
    children: [
      {
        path: '',
        title: 'Syllabi',
        loadComponent: () => import('./syllabus-list/syllabus-list').then((m) => m.SyllabusList),
      },
      {
        path: 'new',
        title: 'Add syllabus',
        canActivate: [roleGuard(['administrator'])],
        loadComponent: () => import('./syllabus-new/syllabus-new').then((m) => m.SyllabusNew),
      },
      ...SYLLABUS_PAGES,
    ],
  },
];

/** The user's own syllabi. */
export const MY_FILES_ROUTES: Routes = [
  {
    path: '',
    data: { areaPath: '/my-files', areaName: 'My files' },
    children: [
      {
        path: '',
        title: 'My files',
        loadComponent: () => import('./my-files/my-files').then((m) => m.MyFiles),
      },
      {
        path: 'new',
        title: 'Add syllabus',
        loadComponent: () => import('./syllabus-new/syllabus-new').then((m) => m.SyllabusNew),
      },
      ...SYLLABUS_PAGES,
    ],
  },
];
