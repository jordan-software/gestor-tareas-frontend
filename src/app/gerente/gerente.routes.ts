import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { EquipoComponent } from './equipo/equipo.component';

export const GERENTE_ROUTES: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'equipo', component: EquipoComponent }
];