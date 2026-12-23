import { RenderMode, ServerRoute } from '@angular/ssr';
import { PROJECTS } from './core/content';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'proyectos/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => PROJECTS.map(({ id }) => ({ id })),
  },
  { path: '', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
