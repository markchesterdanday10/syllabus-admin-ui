import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guards';

const SYLLABUS_PAGES: Routes = [
  {
    path: ':id',
    title: 'Syllabus',
    loadComponent: () =>
      import('./syllabus-detail/syllabus-detail.component').then((m) => m.SyllabusDetailComponent),
  },
  {
    path: ':id/edit',
    title: 'Edit syllabus',
    data: { parentTitle: 'Syllabus' },
    loadComponent: () =>
      import('./syllabus-edit/syllabus-edit.component').then((m) => m.SyllabusEditComponent),
  },
];

// Both areas show the same pages of a syllabus. `areaPath` reaches them as an input, for their links.

/** Every syllabus, for reviewers. */
export const SYLLABI_ROUTES: Routes = [
  {
    path: '',
    data: { areaPath: '/syllabi' },
    children: [
      {
        path: '',
        title: 'Syllabi',
        loadComponent: () =>
          import('./syllabus-list/syllabus-list.component').then((m) => m.SyllabusListComponent),
      },
      {
        path: 'new',
        title: 'Add syllabus',
        canActivate: [roleGuard(['administrator'])],
        loadComponent: () =>
          import('./syllabus-new/syllabus-new.component').then((m) => m.SyllabusNewComponent),
      },
      ...SYLLABUS_PAGES,
    ],
  },
];

/** The user's own syllabi. */
export const MY_FILES_ROUTES: Routes = [
  {
    path: '',
    data: { areaPath: '/my-files' },
    children: [
      {
        path: '',
        title: 'My files',
        loadComponent: () =>
          import('./my-files/my-files.component').then((m) => m.MyFilesComponent),
      },
      {
        path: 'new',
        title: 'Add syllabus',
        loadComponent: () =>
          import('./syllabus-new/syllabus-new.component').then((m) => m.SyllabusNewComponent),
      },
      ...SYLLABUS_PAGES,
    ],
  },
];
