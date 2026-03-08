import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { RolGuard } from './guards/rol.guard';

export const routes: Routes = [
  // Ruta por defecto redirige al login
  { path: '', redirectTo: 'auth', pathMatch: 'full' },

  // Rutas de autenticación
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // Rutas del empleado - protegidas con AuthGuard y RolGuard
  {
    path: 'empleado',
    canActivate: [AuthGuard, RolGuard],
    data: { rol: 'empleado' },
    loadChildren: () => import('./empleado/empleado.routes').then(m => m.EMPLEADO_ROUTES)
  },

  // Rutas del gerente - protegidas con AuthGuard y RolGuard
  {
    path: 'gerente',
    canActivate: [AuthGuard, RolGuard],
    data: { rol: 'gerente' },
    loadChildren: () => import('./gerente/gerente.routes').then(m => m.GERENTE_ROUTES)
  },

  // Rutas del administrador - protegidas con AuthGuard y RolGuard
  {
    path: 'administrador',
    canActivate: [AuthGuard, RolGuard],
    data: { rol: 'administrador' },
    loadChildren: () => import('./administrador/administrador.routes').then(m => m.ADMINISTRADOR_ROUTES)
  },

  // Cualquier ruta no encontrada redirige al login
  { path: '**', redirectTo: 'auth' }
];