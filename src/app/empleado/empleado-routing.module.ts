import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
//import { TareasComponent } from './tareas/tareas.component';

const routes: Routes = [
  { path: '', component: DashboardComponent },
  //{ path: 'tareas', component: TareasComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmpleadoRoutingModule { }