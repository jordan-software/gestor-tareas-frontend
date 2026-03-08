import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { TareasService } from '../../services/tareas.service';
import { UsuariosService } from '../../services/usuarios.service';
import { AreasService } from '../../services/areas.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-tareas',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './tareas.component.html',
  styleUrls: ['./tareas.component.css']
})
export class TareasComponent implements OnInit {

  menu = [
    { label: '🏠 Panel', ruta: '/administrador', hover: false },
    { label: '🏢 Áreas', ruta: '/administrador/areas', hover: false },
    { label: '👤 Usuarios', ruta: '/administrador/usuarios', hover: false },
    { label: '📋 Tareas', ruta: '/administrador/tareas', hover: false }
  ];

  usuario: any = {};
  tareas: any[] = [];
  tareasFiltradas: any[] = [];
  usuarios: any[] = [];
  areas: any[] = [];
  tareaSeleccionada: any = null;

  // Variables de filtro
  filtroEstado: string = '';
  filtroPrioridad: string = '';
  filtroArea: string = '';
  filtroEmpleado: string = '';
  filtroVencidas: boolean = false;

  nuevaTarea = {
    titulo: '',
    descripcion: '',
    prioridad: '',
    area_id: '',
    asignado_a: '',
    fecha_limite: ''
  };

  // Estadísticas de productividad por usuario
  productividad: any[] = [];

  constructor(
    private router: Router,
    private tareasService: TareasService,
    private usuariosService: UsuariosService,
    private areasService: AreasService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarTareas();
    this.cargarUsuarios();
    this.cargarAreas();
  }

  cargarTareas() {
    this.tareasService.getTareas().subscribe({
      next: (data) => {
        this.tareas = data;
        this.tareasFiltradas = data;
        this.calcularProductividad(); // Calculamos productividad al cargar
      },
      error: (err) => { console.error('Error al cargar tareas:', err); }
    });
  }

  cargarUsuarios() {
    this.usuariosService.getUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data.filter((u: any) => u.rol === 'empleado');
      },
      error: (err) => { console.error('Error al cargar usuarios:', err); }
    });
  }

  cargarAreas() {
    this.areasService.getAreas().subscribe({
      next: (data) => { this.areas = data; },
      error: (err) => { console.error('Error al cargar áreas:', err); }
    });
  }

  // FILTROS REALES 
  aplicarFiltros() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    this.tareasFiltradas = this.tareas.filter(tarea => {
      const coincideEstado = this.filtroEstado ? tarea.estado === this.filtroEstado : true;
      const coincidePrioridad = this.filtroPrioridad ? tarea.prioridad === this.filtroPrioridad : true;
      const coincideArea = this.filtroArea ? tarea.area_nombre === this.filtroArea : true;
      const coincideEmpleado = this.filtroEmpleado ? tarea.asignado_a_nombre === this.filtroEmpleado : true;

      // Filtro de tareas vencidas
      let coincideVencida = true;
      if (this.filtroVencidas) {
        const fechaLimite = tarea.fecha_limite ? new Date(tarea.fecha_limite) : null;
        coincideVencida = fechaLimite !== null &&
          fechaLimite < hoy &&
          tarea.estado !== 'Completada';
      }

      return coincideEstado && coincidePrioridad && coincideArea && coincideEmpleado && coincideVencida;
    });
  }

  limpiarFiltros() {
    this.filtroEstado = '';
    this.filtroPrioridad = '';
    this.filtroArea = '';
    this.filtroEmpleado = '';
    this.filtroVencidas = false;
    this.tareasFiltradas = this.tareas;
  }

  // ─── INDICADOR DE TAREAS VENCIDAS ─────────────────────────────────────────
  estaVencida(tarea: any): boolean {
    if (!tarea.fecha_limite || tarea.estado === 'Completada') return false;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaLimite = new Date(tarea.fecha_limite);
    return fechaLimite < hoy;
  }

  getTotalVencidas(): number {
    return this.tareas.filter(t => this.estaVencida(t)).length;
  }

  // ─── PRODUCTIVIDAD POR USUARIO ─────────────────────────────────────────────
  calcularProductividad() {
    // Agrupamos tareas por empleado
    const mapa: any = {};

    this.tareas.forEach(tarea => {
      const nombre = tarea.asignado_a_nombre || 'Sin asignar';
      if (!mapa[nombre]) {
        mapa[nombre] = { nombre, total: 0, completadas: 0, vencidas: 0 };
      }
      mapa[nombre].total++;
      if (tarea.estado === 'Completada') mapa[nombre].completadas++;
      if (this.estaVencida(tarea)) mapa[nombre].vencidas++;
    });

    // Convertimos el mapa a array y calculamos porcentaje
    this.productividad = Object.values(mapa).map((emp: any) => ({
      ...emp,
      porcentaje: emp.total > 0 ? Math.round((emp.completadas / emp.total) * 100) : 0
    }));

    // Ordenamos por porcentaje de mayor a menor
    this.productividad.sort((a, b) => b.porcentaje - a.porcentaje);
  }

  getColorProductividad(porcentaje: number): string {
    if (porcentaje >= 75) return '#2e7d32';
    if (porcentaje >= 50) return '#f57f17';
    return '#c62828';
  }

  getBgProductividad(porcentaje: number): string {
    if (porcentaje >= 75) return '#e8f5e9';
    if (porcentaje >= 50) return '#fff8e1';
    return '#ffebee';
  }

  // ─── EXPORTAR EXCEL ────────────────────────────────────────────────────────
  exportarExcel() {
    // Preparamos los datos para exportar
    const datos = this.tareasFiltradas.map((t, i) => ({
      '#': i + 1,
      'Título': t.titulo,
      'Descripción': t.descripcion || '',
      'Área': t.area_nombre || '',
      'Asignado a': t.asignado_a_nombre || '',
      'Estado': t.estado,
      'Prioridad': t.prioridad,
      'Fecha Límite': t.fecha_limite ? new Date(t.fecha_limite).toLocaleDateString('es-EC') : '',
      'Vencida': this.estaVencida(t) ? 'Sí' : 'No'
    }));

    // Creamos la hoja de Excel
    const hoja = XLSX.utils.json_to_sheet(datos);

    // Ajustamos el ancho de las columnas
    hoja['!cols'] = [
      { wch: 5 },  // #
      { wch: 30 }, // Título
      { wch: 40 }, // Descripción
      { wch: 20 }, // Área
      { wch: 20 }, // Asignado a
      { wch: 20 }, // Estado
      { wch: 12 }, // Prioridad
      { wch: 15 }, // Fecha Límite
      { wch: 10 }  // Vencida
    ];

    // Creamos el libro de Excel
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, 'Tareas');

    // Descargamos el archivo con fecha actual
    const fecha = new Date().toLocaleDateString('es-EC').replace(/\//g, '-');
    XLSX.writeFile(libro, `tareas_${fecha}.xlsx`);

    Swal.fire({
      icon: 'success',
      title: '¡Exportado!',
      text: 'El archivo Excel fue descargado exitosamente',
      confirmButtonColor: '#1a237e',
      timer: 1500,
      showConfirmButton: false
    });
  }

  // ─── CRUD ──────────────────────────────────────────────────────────────────
  seleccionarTarea(tarea: any) {
    this.tareaSeleccionada = {
      id: tarea.id,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      estado: tarea.estado,
      prioridad: tarea.prioridad,
      area_id: tarea.area_id,
      asignado_a: tarea.asignado_a,
      fecha_limite: tarea.fecha_limite ? tarea.fecha_limite.substring(0, 10) : ''
    };
  }

  guardarTarea() {
    if (!this.nuevaTarea.titulo.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El título es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.prioridad) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona una prioridad', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.area_id) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona un área', confirmButtonColor: '#1a237e' });
      return;
    }
    if (!this.nuevaTarea.asignado_a) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona un empleado', confirmButtonColor: '#1a237e' });
      return;
    }

    this.tareasService.crearTarea(this.nuevaTarea).subscribe({
      next: () => {
        this.cargarTareas();
        this.nuevaTarea = { titulo: '', descripcion: '', prioridad: '', area_id: '', asignado_a: '', fecha_limite: '' };
        this.cerrarModal('modalNuevaTarea');
        Swal.fire({ icon: 'success', title: '¡Tarea creada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al crear tarea', confirmButtonColor: '#1a237e' });
      }
    });
  }

  getCompletadas(): number {
    return this.tareas.filter(t => t.estado === 'Completada').length;
  }

  actualizarTarea() {
    if (!this.tareaSeleccionada.titulo.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El título es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }

    this.tareasService.actualizarTarea(this.tareaSeleccionada.id, this.tareaSeleccionada).subscribe({
      next: () => {
        this.cargarTareas();
        this.tareaSeleccionada = null;
        this.cerrarModal('modalEditarTarea');
        Swal.fire({ icon: 'success', title: '¡Tarea actualizada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al actualizar tarea', confirmButtonColor: '#1a237e' });
      }
    });
  }

  eliminarTarea() {
    Swal.fire({
      icon: 'warning',
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar "${this.tareaSeleccionada.titulo}"? Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonColor: '#c62828',
      cancelButtonColor: '#666',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.tareasService.eliminarTarea(this.tareaSeleccionada.id).subscribe({
          next: () => {
            this.cargarTareas();
            this.tareaSeleccionada = null;
            Swal.fire({ icon: 'success', title: '¡Eliminada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
          },
          error: (err) => {
            Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al eliminar', confirmButtonColor: '#1a237e' });
          }
        });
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

  getEstiloEstado(estado: string): string {
    const estilos: any = {
      'Creada': 'background: #eeeeee; color: #424242;',
      'En Proceso': 'background: #fff8e1; color: #f57f17;',
      'En Revisión': 'background: #e0f7fa; color: #00838f;',
      'Pendiente': 'background: #ffebee; color: #c62828;',
      'Realizando Correcciones': 'background: #e8eaf6; color: #1a237e;',
      'Completada': 'background: #e8f5e9; color: #2e7d32;'
    };
    return estilos[estado] || 'background: #eeeeee; color: #424242;';
  }

  getEstiloPrioridad(prioridad: string): string {
    const estilos: any = {
      'Alta': 'background: #ffebee; color: #c62828;',
      'Media': 'background: #fff8e1; color: #f57f17;',
      'Baja': 'background: #eeeeee; color: #424242;'
    };
    return estilos[prioridad] || 'background: #eeeeee; color: #424242;';
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}