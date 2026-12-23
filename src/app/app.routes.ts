import { Routes } from '@angular/router';
import { findProject } from './core/content';
import { Home } from './home/home';

const HOME_TITLE = 'Borja Chacón Álvarez, Full Stack Developer';

export const routes: Routes = [
  { path: '', component: Home, title: HOME_TITLE, pathMatch: 'full' },
  {
    path: 'proyectos/:id',
    canMatch: [(_route, segments) => !!findProject(segments[1]?.path ?? '')],
    title: (route) => `${findProject(route.params['id'])?.name}, Borja Chacón Álvarez`,
    loadComponent: () => import('./project/project-page').then((m) => m.ProjectPage),
  },
  {
    path: '**',
    title: '404, Borja Chacón Álvarez',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
  },
];
