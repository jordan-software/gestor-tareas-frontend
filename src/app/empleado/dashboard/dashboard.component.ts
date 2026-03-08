import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { TareasService } from '../../services/tareas.service';
import { AuthService } from '../../services/auth.service';
import { UtilsService } from '../../services/utils.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  menu = [
    { label: '📋 Mis Tareas', ruta: '/empleado', hover: false }
  ];

  // Datos del usuario logueado
  usuario: any = {};

  // Lista de tareas del empleado
  tareas: any[] = [];

  // Tarea seleccionada para cambiar estado
  tareaSeleccionada: any = null;

  // Nuevos campos para crear tarea
  nuevaTarea = {
    titulo: '',
    descripcion: '',
    prioridad: '',
    fecha_limite: ''
  };

  constructor(
    private router: Router,
    private tareasService: TareasService,
    private authService: AuthService,
    public utils: UtilsService
    
  ) { }

  ngOnInit() {
    // Obtenemos el usuario del localStorage
    this.usuario = this.authService.getUsuario();

    // Cargamos las tareas del empleado
    this.cargarTareas();
  }

  // Agrega estas variables junto a las demás
  tareasFiltradas: any[] = [];
  filtroEstado: string = '';
  filtroPrioridad: string = '';

  esMiTarea(tarea: any): boolean {
    return Number(tarea.asignado_a) === Number(this.usuario.id);
  }

  // Modifica cargarTareas para inicializar tareasFiltradas
  cargarTareas() {
    this.tareasService.getTareasPorArea(this.usuario.area_id).subscribe({
      next: (tareas) => {
        this.tareas = tareas;
        this.tareasFiltradas = tareas; // Inicializamos con todas
      },
      error: (err) => { console.error('Error al cargar tareas:', err); }
    });
  }


  // Agrega este método para aplicar filtros
  aplicarFiltros() {
    this.tareasFiltradas = this.tareas.filter(tarea => {
      const coincideEstado = this.filtroEstado ? tarea.estado === this.filtroEstado : true;
      const coincidePrioridad = this.filtroPrioridad ? tarea.prioridad === this.filtroPrioridad : true;
      return coincideEstado && coincidePrioridad;
    });
  }

  // Agrega este método para limpiar filtros
  limpiarFiltros() {
    this.filtroEstado = '';
    this.filtroPrioridad = '';
    this.tareasFiltradas = this.tareas;
  }

  // Guarda la tarea seleccionada para cambiar estado
  seleccionarTarea(tarea: any) {
    this.tareaSeleccionada = tarea;
  }

  // Cambia el estado de la tarea seleccionada
  cambiarEstado(nuevoEstado: string) {
    if (!this.tareaSeleccionada) return;

    this.tareasService.cambiarEstado(this.tareaSeleccionada.id, nuevoEstado).subscribe({
      next: () => {
        // Actualizamos el estado en la lista sin recargar
        this.tareaSeleccionada.estado = nuevoEstado;
        this.tareaSeleccionada = null;
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);
      }
    });
  }

  // Crea una nueva tarea
  guardarTarea() {
    if (!this.nuevaTarea.titulo.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El título es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.prioridad) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona una prioridad', confirmButtonColor: '#1a237e' });
      return;
    }

    const tarea = {
      ...this.nuevaTarea,
      asignado_a: this.usuario.id,
      area_id: this.usuario.area_id
    };

    this.tareasService.crearTarea(tarea).subscribe({
      next: () => {
        this.cargarTareas();
        this.nuevaTarea = { titulo: '', descripcion: '', prioridad: '', fecha_limite: '' };
        this.cerrarModal('modalNuevaTarea');
        Swal.fire({ icon: 'success', title: '¡Tarea creada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al crear tarea', confirmButtonColor: '#1a237e' });
      }
    });
  }

  cerrarModal(modalId: string) {
    const modal = document.getElementById(modalId);
    if (modal) {
      const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) bootstrapModal.hide();
    }
  }


  // Retorna el estilo del badge según el estado
  

  // Retorna el estilo del badge según la prioridad
  

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }

}