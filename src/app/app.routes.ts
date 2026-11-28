import { Routes } from '@angular/router';
import HomePage from './pages/home/home-page';

export const routes: Routes = [
  { path: '', component: HomePage },
  {
    path: 'projects/:slug',
    loadComponent: () => import('./pages/project-detail/project-detail-page'),
  },
  { path: '**', redirectTo: '' },
];
