import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { TareasService } from '../../services/tareas.service';
import { UsuariosService } from '../../services/usuarios.service';
import { AuthService } from '../../services/auth.service';
import { UtilsService } from '../../services/utils.service';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Chart, registerables } from 'chart.js';
import Swal from 'sweetalert2';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, DragDropModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {

  @ViewChild('graficoDona') graficoDona!: ElementRef;

  menu = [
    { label: '📋 Tareas del Equipo', ruta: '/gerente', hover: false },
    { label: '👥 Mi Equipo', ruta: '/gerente/equipo', hover: false }
  ];

  usuario: any = {};
  tareas: any[] = [];
  tareasFiltradas: any[] = [];
  empleados: any[] = [];
  tareaSeleccionada: any = null;
  tareaDetalle: any = null;
  nuevoAsignadoId: any = '';
  chartDona: any = null;
  vistaLista: boolean = false;

  // Controla si se muestra la vista lista o kanban
  vistaKanban: boolean = false;

  // Columnas del kanban agrupadas por empleado
  columnasKanban: any[] = [];

  // Resumen del área
  resumen = {
    total: 0,
    completadas: 0,
    pendientes: 0,
    enProceso: 0,
    vencidas: 0
  };

  filtroEstado: string = '';
  filtroPrioridad: string = '';
  filtroEmpleado: string = '';

  nuevaTarea = {
    titulo: '',
    descripcion: '',
    asignado_a: '',
    prioridad: '',
    fecha_limite: ''
  };

  constructor(
    private router: Router,
    private tareasService: TareasService,
    private usuariosService: UsuariosService,
    private authService: AuthService,
    public utils: UtilsService
  ) { }

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarTareas();
    this.cargarEmpleados();
  }

  ngAfterViewInit() {
    this.vistaLista = true;
  }

  cargarTareas() {
    this.tareasService.getTareasPorArea(this.usuario.area_id).subscribe({
      next: (tareas) => {
        this.tareas = tareas;
        this.tareasFiltradas = tareas;
        this.calcularResumen();
        this.construirKanban(); // Construimos el kanban al cargar
        setTimeout(() => this.generarGraficoDona(), 100);
      },
      error: (err) => { console.error('Error al cargar tareas:', err); }
    });
  }

  cargarEmpleados() {
    this.usuariosService.getEmpleadosPorArea(this.usuario.area_id).subscribe({
      next: (empleados) => {
        this.empleados = empleados;
        this.construirKanban(); // ← construimos el kanban cuando ya tenemos empleados
      },
      error: (err) => { console.error('Error al cargar empleados:', err); }
    });
  }

  // Calcula el resumen de tareas del área
  calcularResumen() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    this.resumen = {
      total: this.tareas.length,
      completadas: this.tareas.filter(t => t.estado === 'Completada').length,
      pendientes: this.tareas.filter(t => t.estado === 'Pendiente').length,
      enProceso: this.tareas.filter(t => t.estado === 'En Proceso').length,
      vencidas: this.tareas.filter(t => {
        if (!t.fecha_limite || t.estado === 'Completada') return false;
        return new Date(t.fecha_limite) < hoy;
      }).length
    };
  }

  // Genera el gráfico de dona con los estados de las tareas
  generarGraficoDona() {
    if (!this.graficoDona) return;
    if (this.chartDona) this.chartDona.destroy();

    const estados = ['Creada', 'En Proceso', 'En Revisión', 'Pendiente', 'Realizando Correcciones', 'Completada'];
    const conteos = estados.map(e => this.tareas.filter(t => t.estado === e).length);

    this.chartDona = new Chart(this.graficoDona.nativeElement, {
      type: 'doughnut',
      data: {
        labels: estados,
        datasets: [{
          data: conteos,
          backgroundColor: ['#e0e0e0', '#fff8e1', '#e0f7fa', '#ffebee', '#e8eaf6', '#e8f5e9'],
          borderColor: ['#bdbdbd', '#f57f17', '#00838f', '#c62828', '#1a237e', '#2e7d32'],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 11 }, padding: 10 }
          }
        }
      }
    });
  }

  // Construye las columnas del kanban agrupando tareas por empleado
  construirKanban() {
    this.columnasKanban = this.empleados.map(emp => ({
      empleado: emp,
      tareas: this.tareasFiltradas.filter(t =>
        Number(t.asignado_a) === Number(emp.id)
      )
    }));
  }

  // Retorna los ids de todas las listas conectadas excepto la actual
  getListasConectadas(empleadoId: number): string[] {
    return this.columnasKanban
      .filter(c => c.empleado.id !== empleadoId)
      .map(c => 'lista-' + c.empleado.id);
  }

  // Se ejecuta cuando se suelta una tarea en una columna
  onDrop(event: CdkDragDrop<any[]>, empleadoDestino: any) {
    if (event.previousContainer === event.container) {
      // Movimiento dentro de la misma columna
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Movimiento a otra columna = reasignación
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      // Llamamos al backend para reasignar la tarea
      const tarea = event.container.data[event.currentIndex];
      this.tareasService.reasignarTarea(tarea.id, empleadoDestino.id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: '¡Tarea reasignada!',
            text: `Asignada a ${empleadoDestino.nombre}`,
            confirmButtonColor: '#1a237e',
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo reasignar la tarea', confirmButtonColor: '#1a237e' });
        }
      });
    }
  }

  // Aplica los filtros seleccionados
  aplicarFiltros() {
    this.tareasFiltradas = this.tareas.filter(tarea => {
      const coincideEstado = this.filtroEstado ? tarea.estado === this.filtroEstado : true;
      const coincidePrioridad = this.filtroPrioridad ? tarea.prioridad === this.filtroPrioridad : true;
      const coincideEmpleado = this.filtroEmpleado ? tarea.asignado_a_nombre === this.filtroEmpleado : true;
      return coincideEstado && coincidePrioridad && coincideEmpleado;
    });
    this.construirKanban(); // Actualizamos el kanban con los filtros
  }

  // Limpia todos los filtros
  limpiarFiltros() {
    this.filtroEstado = '';
    this.filtroPrioridad = '';
    this.filtroEmpleado = '';
    this.tareasFiltradas = this.tareas;
    this.construirKanban(); // Reconstruimos el kanban sin filtros
  }

  // Guarda la tarea seleccionada para reasignar
  seleccionarTarea(tarea: any) {
    this.tareaSeleccionada = {
      ...tarea,
      fecha_limite: tarea.fecha_limite ? tarea.fecha_limite.substring(0, 10) : ''
    };
  }

  // Crea una nueva tarea en el área del gerente
  guardarTarea() {
    if (!this.nuevaTarea.titulo.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El título es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.prioridad) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona una prioridad', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.asignado_a) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona un empleado', confirmButtonColor: '#1a237e' });
      return;
    }

    const tarea = { ...this.nuevaTarea, area_id: this.usuario.area_id };

    this.tareasService.crearTarea(tarea).subscribe({
      next: () => {
        this.cargarTareas();
        this.nuevaTarea = { titulo: '', descripcion: '', asignado_a: '', prioridad: '', fecha_limite: '' };
        this.cerrarModal('modalNuevaTarea');
        Swal.fire({ icon: 'success', title: '¡Tarea creada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al crear tarea', confirmButtonColor: '#1a237e' });
      }
    });
  }

  // Reasigna una tarea a otro empleado
  reasignarTarea(asignado_a: number) {
    if (!this.tareaSeleccionada) return;

    this.tareasService.reasignarTarea(this.tareaSeleccionada.id, asignado_a).subscribe({
      next: () => {
        this.cargarTareas();
        this.tareaSeleccionada = null;
        this.cerrarModal('modalReasignar');
        Swal.fire({ icon: 'success', title: '¡Tarea reasignada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al reasignar', confirmButtonColor: '#1a237e' });
      }
    });
  }

  // Verifica si una tarea está vencida
  estaVencida(tarea: any): boolean {
    if (!tarea.fecha_limite || tarea.estado === 'Completada') return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return new Date(tarea.fecha_limite) < hoy;
  }

  // Cierra un modal de Bootstrap por su id
  cerrarModal(modalId: string) {
    const modal = document.getElementById(modalId);
    if (modal) {
      const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) bootstrapModal.hide();
    }
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}