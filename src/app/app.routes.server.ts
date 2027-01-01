import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Server,
    // Pages hold what the visitor may see, and even the login page depends on who is signed in.
    headers: { 'Cache-Control': 'no-store' },
  },
];
