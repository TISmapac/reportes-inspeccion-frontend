import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { rolGuard } from './core/guards/rol.guard';

const EDITOR = rolGuard(['ADMIN', 'EDITOR']);
const ADMIN = rolGuard(['ADMIN']);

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
      // Reportes: lista y vista accesibles a todos los roles; crear/editar solo ADMIN/EDITOR
      {
        path: 'reportes',
        loadComponent: () =>
          import('./pages/reportes/reportes-list/reportes-list.component').then(
            (m) => m.ReportesListComponent
          ),
      },
      {
        path: 'reportes/nuevo',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/reportes/reporte-form/reporte-form.component').then(
            (m) => m.ReporteFormComponent
          ),
      },
      {
        path: 'reportes/:id/editar',
        canActivate: [EDITOR],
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
      // Inspectores: módulo de gestión, solo ADMIN/EDITOR
      {
        path: 'inspectores',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/inspectores/inspectores-list/inspectores-list.component').then(
            (m) => m.InspectoresListComponent
          ),
      },
      {
        path: 'inspectores/nuevo',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/inspectores/inspector-form/inspector-form.component').then(
            (m) => m.InspectorFormComponent
          ),
      },
      {
        path: 'inspectores/:id/editar',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/inspectores/inspector-form/inspector-form.component').then(
            (m) => m.InspectorFormComponent
          ),
      },
      // Tipo de Reportes: módulo de gestión, solo ADMIN/EDITOR
      {
        path: 'tipo-reportes',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reportes-list/tipo-reportes-list.component').then(
            (m) => m.TipoReportesListComponent
          ),
      },
      {
        path: 'tipo-reportes/nuevo',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reporte-form/tipo-reporte-form.component').then(
            (m) => m.TipoReporteFormComponent
          ),
      },
      {
        path: 'tipo-reportes/:id/editar',
        canActivate: [EDITOR],
        loadComponent: () =>
          import('./pages/tipo-reportes/tipo-reporte-form/tipo-reporte-form.component').then(
            (m) => m.TipoReporteFormComponent
          ),
      },
      // Administración de usuarios: solo ADMIN
      {
        path: 'admin/usuarios',
        canActivate: [ADMIN],
        loadComponent: () =>
          import('./pages/admin/usuarios-list/usuarios-list.component').then(
            (m) => m.UsuariosListComponent
          ),
      },
      {
        path: 'admin/usuarios/nuevo',
        canActivate: [ADMIN],
        loadComponent: () =>
          import('./pages/admin/usuario-form/usuario-form.component').then(
            (m) => m.UsuarioFormComponent
          ),
      },
    ],
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
