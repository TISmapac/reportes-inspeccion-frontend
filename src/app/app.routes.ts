import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./layout/layout.component').then((m) => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'reportes', pathMatch: 'full' },
      {
        path: 'reportes',
        loadComponent: () =>
          import('./pages/reportes/reportes-list/reportes-list.component').then(
            (m) => m.ReportesListComponent
          ),
      },
      {
        path: 'reportes/nuevo',
        loadComponent: () =>
          import('./pages/reportes/reporte-form/reporte-form.component').then(
            (m) => m.ReporteFormComponent
          ),
      },
      {
        path: 'reportes/:id/editar',
        loadComponent: () =>
          import('./pages/reportes/reporte-form/reporte-form.component').then(
            (m) => m.ReporteFormComponent
          ),
      },
      {
        path: 'reportes/:id',
        loadComponent: () =>
          import('./pages/reportes/reporte-view/reporte-view.component').then(
            (m) => m.ReporteViewComponent
          ),
      },
      {
        path: 'inspectores',
        loadComponent: () =>
          import('./pages/inspectores/inspectores-list/inspectores-list.component').then(
            (m) => m.InspectoresListComponent
          ),
      },
      {
        path: 'inspectores/nuevo',
        loadComponent: () =>
          import('./pages/inspectores/inspector-form/inspector-form.component').then(
            (m) => m.InspectorFormComponent
          ),
      },
      {
        path: 'inspectores/:id/editar',
        loadComponent: () =>
          import('./pages/inspectores/inspector-form/inspector-form.component').then(
            (m) => m.InspectorFormComponent
          ),
      },
      {
        path: 'tipo-reportes',
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reportes-list/tipo-reportes-list.component').then(
            (m) => m.TipoReportesListComponent
          ),
      },
      {
        path: 'tipo-reportes/nuevo',
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reporte-form/tipo-reporte-form.component').then(
            (m) => m.TipoReporteFormComponent
          ),
      },
      {
        path: 'tipo-reportes/:id/editar',
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reporte-form/tipo-reporte-form.component').then(
            (m) => m.TipoReporteFormComponent
          ),
      },
    ],
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
