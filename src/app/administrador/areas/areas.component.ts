import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AreasService } from '../../services/areas.service';
import { UsuariosService } from '../../services/usuarios.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-areas',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './areas.component.html',
  styleUrls: ['./areas.component.css']
})
export class AreasComponent implements OnInit {

  menu = [
    { label: '🏠 Panel', ruta: '/administrador', hover: false },
    { label: '🏢 Áreas', ruta: '/administrador/areas', hover: false },
    { label: '👤 Usuarios', ruta: '/administrador/usuarios', hover: false },
    { label: '📋 Tareas', ruta: '/administrador/tareas', hover: false }
  ];

  usuario: any = {};
  areas: any[] = [];
  areaSeleccionada: any = null;

  // Empleados del área seleccionada para ver en modal
  empleadosArea: any[] = [];
  areaMostrandoEmpleados: any = null;

  nuevaArea = {
    nombre: '',
    descripcion: ''
  };

  constructor(
    private router: Router,
    private areasService: AreasService,
    private usuariosService: UsuariosService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarAreas();
  }

  cargarAreas() {
    this.areasService.getAreas().subscribe({
      next: (data) => { this.areas = data; },
      error: (err) => { console.error('Error al cargar áreas:', err); }
    });
  }

  // ─── VER EMPLEADOS DEL ÁREA ────────────────────────────────────────────────
  verEmpleados(area: any) {
    this.areaMostrandoEmpleados = area;
    this.empleadosArea = [];

    // Cargamos todos los usuarios y filtramos por área
    this.usuariosService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.empleadosArea = usuarios.filter((u: any) =>
          u.area_id === area.id && u.rol === 'empleado'
        );
      },
      error: (err) => { console.error('Error al cargar empleados:', err); }
    });
  }

  getInicialNombre(nombre: string): string {
    return nombre ? nombre.charAt(0).toUpperCase() : '?';
  }

  seleccionarArea(area: any) {
    this.areaSeleccionada = { ...area };
  }

  cerrarModal(modalId: string) {
    const modal = document.getElementById(modalId);
    if (modal) {
      const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) bootstrapModal.hide();
    }
  }

  guardarArea() {
    if (!this.nuevaArea.nombre.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El nombre del área es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }

    this.areasService.crearArea(this.nuevaArea).subscribe({
      next: () => {
        this.cargarAreas();
        this.nuevaArea = { nombre: '', descripcion: '' };
        this.cerrarModal('modalNuevaArea');
        Swal.fire({ icon: 'success', title: '¡Área creada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al crear área', confirmButtonColor: '#1a237e' });
      }
    });
  }

  actualizarArea() {
    if (!this.areaSeleccionada.nombre.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El nombre del área es obligatorio', confirmButtonColor: '#1a237e' });
      return;
    }

    this.areasService.actualizarArea(this.areaSeleccionada.id, this.areaSeleccionada).subscribe({
      next: () => {
        this.cargarAreas();
        this.areaSeleccionada = null;
        this.cerrarModal('modalEditarArea');
        Swal.fire({ icon: 'success', title: '¡Área actualizada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
      },
      error: (err) => {
        Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al actualizar área', confirmButtonColor: '#1a237e' });
      }
    });
  }

  eliminarArea() {
    Swal.fire({
      icon: 'warning',
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar el área "${this.areaSeleccionada.nombre}"? Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonColor: '#c62828',
      cancelButtonColor: '#666',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.areasService.eliminarArea(this.areaSeleccionada.id).subscribe({
          next: () => {
            this.cargarAreas();
            this.areaSeleccionada = null;
            Swal.fire({ icon: 'success', title: '¡Eliminada!', confirmButtonColor: '#1a237e', timer: 1500, showConfirmButton: false });
          },
          error: (err) => {
            Swal.fire({ icon: 'error', title: 'Error', text: err.error?.mensaje || 'Error al eliminar área', confirmButtonColor: '#1a237e' });
          }
        });
      }
    });
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}