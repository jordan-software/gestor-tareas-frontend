import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AreasComponent } from './areas/areas.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { TareasComponent } from './tareas/tareas.component';

export const ADMINISTRADOR_ROUTES: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'areas', component: AreasComponent },
  { path: 'usuarios', component: UsuariosComponent },
  { path: 'tareas', component: TareasComponent }
];