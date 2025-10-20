// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { BlankComponent } from './layouts/blank/blank.component';
import { FullComponent } from './layouts/full/full.component';
import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: FullComponent,
    children: [
      { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        canActivate: [authGuard],
        loadChildren: () => import('./pages/pages.routes').then(m => m.PagesRoutes),
      },
      {
        path: 'ui-components',
        canActivate: [authGuard],
        loadChildren: () => import('./pages/ui-components/ui-components.routes').then(m => m.UiComponentsRoutes),
      },
      {
        path: 'extra',
        canActivate: [authGuard],
        loadChildren: () => import('./pages/extra/extra.routes').then(m => m.ExtraRoutes),
      },
      // ejemplo admin:
      // { path: 'admin', canActivate: [authGuard, adminGuard], loadComponent: ... }
    ],
  },
  {
    path: '',
    component: BlankComponent,
    children: [
      {
        path: 'authentication',
        loadChildren: () => import('./pages/authentication/authentication.routes').then(m => m.AuthenticationRoutes),
      },
    ],
  },
  { path: '**', redirectTo: 'authentication/error' },
];
