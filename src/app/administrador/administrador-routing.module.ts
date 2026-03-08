import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AreasComponent } from './areas/areas.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { TareasComponent } from './tareas/tareas.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'areas', component: AreasComponent },
  { path: 'usuarios', component: UsuariosComponent },
  { path: 'tareas', component: TareasComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdministradorRoutingModule { }
