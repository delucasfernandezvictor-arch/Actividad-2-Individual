import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    // Carga diferida de un componente standalone (sin módulo de rutas).
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];
