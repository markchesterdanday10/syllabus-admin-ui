import { RenderMode, ServerRoute } from '@angular/ssr';

/** Who is signed in decides what even the login page answers, so nothing may store a page. */
const headers = { 'Cache-Control': 'no-store' };

/** The pages for signed-in users are still rendered by the browser. */
const BROWSER_PATHS = [
  '',
  'dashboard',
  'syllabi/**',
  'school-years/**',
  'subjects/**',
  'faculty/**',
  'my-files/**',
  'account',
];

export const serverRoutes: ServerRoute[] = [
  ...BROWSER_PATHS.map((path): ServerRoute => ({ path, renderMode: RenderMode.Client, headers })),
  { path: '**', renderMode: RenderMode.Server, headers },
];
