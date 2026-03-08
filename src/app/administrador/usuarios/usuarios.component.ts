import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { UsuariosService } from '../../services/usuarios.service';
import { AreasService } from '../../services/areas.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.css']
})
export class UsuariosComponent implements OnInit {

  menu = [
    { label: '🏠 Panel', ruta: '/administrador', hover: false },
    { label: '🏢 Áreas', ruta: '/administrador/areas', hover: false },
    { label: '👤 Usuarios', ruta: '/administrador/usuarios', hover: false },
    { label: '📋 Tareas', ruta: '/administrador/tareas', hover: false }
  ];

  usuario: any = {};
  usuarios: any[] = [];
  areas: any[] = [];
  usuarioSeleccionado: any = null;
  mostrarPassword: boolean = false;

  nuevoUsuario = {
    nombre: '',
    cedula: '',
    edad: '',
    email: '',
    password: '',
    rol: '',
    area_id: ''
  };

  constructor(
    private router: Router,
    private usuariosService: UsuariosService,
    private areasService: AreasService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarUsuarios();
    this.cargarAreas();
  }

  cerrarModal(modalId: string) {
    const modal = document.getElementById(modalId);
    if (modal) {
      const bootstrapModal = (window as any).bootstrap.Modal.getInstance(modal);
      if (bootstrapModal) bootstrapModal.hide();
    }
  }

  cargarUsuarios() {
    this.usuariosService.getUsuarios().subscribe({
      next: (data) => { this.usuarios = data; },
      error: (err) => { console.error('Error al cargar usuarios:', err); }
    });
  }

  cargarAreas() {
    this.areasService.getAreas().subscribe({
      next: (data) => { this.areas = data; },
      error: (err) => { console.error('Error al cargar áreas:', err); }
    });
  }

  seleccionarUsuario(usuario: any) {
    this.usuarioSeleccionado = { ...usuario };
  }

  // VALIDACIONES REUTILIZABLES 

  // Solo letras, espacios, tildes y ñ
  validarNombre(nombre: string): boolean {
    const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
    return regex.test(nombre.trim());
  }

  // Cédula ecuatoriana: exactamente 10 dígitos numéricos
  validarCedula(cedula: string): boolean {
    const regex = /^[0-9]{10}$/;
    return regex.test(cedula);
  }

  // Edad: número entero entre 18 y 100
  validarEdad(edad: any): boolean {
    const num = Number(edad);
    return Number.isInteger(num) && num >= 18 && num <= 60;
  }

  // Email con formato válido
  validarEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
  }

  // Ejecutamos todas las validaciones para crear usuario
  validarFormularioNuevo(): boolean {

    if (!this.nuevoUsuario.nombre.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El nombre es obligatorio', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.validarNombre(this.nuevoUsuario.nombre)) {
      Swal.fire({ icon: 'error', title: 'Nombre inválido', text: 'El nombre solo puede contener letras y espacios', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (this.nuevoUsuario.cedula && !this.validarCedula(this.nuevoUsuario.cedula)) {
      Swal.fire({ icon: 'error', title: 'Cédula inválida', text: 'La cédula debe tener exactamente 10 dígitos numéricos', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (this.nuevoUsuario.edad && !this.validarEdad(this.nuevoUsuario.edad)) {
      Swal.fire({ icon: 'error', title: 'Edad inválida', text: 'La edad debe ser un número entero entre 18 y 60', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.nuevoUsuario.email.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El email es obligatorio', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.validarEmail(this.nuevoUsuario.email)) {
      Swal.fire({ icon: 'error', title: 'Email inválido', text: 'Ingresa un email con formato válido', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.nuevoUsuario.password.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'La contraseña es obligatoria', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (this.nuevoUsuario.password.length < 6) {
      Swal.fire({ icon: 'warning', title: 'Contraseña muy corta', text: 'La contraseña debe tener al menos 6 caracteres', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.nuevoUsuario.rol) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona un rol', confirmButtonColor: '#1a237e' });
      return false;
    }

    return true;
  }

  // Ejecutamos todas las validaciones para editar usuario
  validarFormularioEditar(): boolean {

    if (!this.usuarioSeleccionado.nombre.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El nombre es obligatorio', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.validarNombre(this.usuarioSeleccionado.nombre)) {
      Swal.fire({ icon: 'error', title: 'Nombre inválido', text: 'El nombre solo puede contener letras y espacios', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (this.usuarioSeleccionado.cedula && !this.validarCedula(this.usuarioSeleccionado.cedula)) {
      Swal.fire({ icon: 'error', title: 'Cédula inválida', text: 'La cédula debe tener exactamente 10 dígitos numéricos', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (this.usuarioSeleccionado.edad && !this.validarEdad(this.usuarioSeleccionado.edad)) {
      Swal.fire({ icon: 'error', title: 'Edad inválida', text: 'La edad debe ser un número entero entre 18 y 100', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.usuarioSeleccionado.email.trim()) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'El email es obligatorio', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.validarEmail(this.usuarioSeleccionado.email)) {
      Swal.fire({ icon: 'error', title: 'Email inválido', text: 'Ingresa un email con formato válido', confirmButtonColor: '#1a237e' });
      return false;
    }

    if (!this.usuarioSeleccionado.rol) {
      Swal.fire({ icon: 'warning', title: 'Campo requerido', text: 'Selecciona un rol', confirmButtonColor: '#1a237e' });
      return false;
    }

    return true;
  }

  guardarUsuario() {
    if (!this.validarFormularioNuevo()) return;

    this.usuariosService.crearUsuario(this.nuevoUsuario).subscribe({
      next: () => {
        this.cargarUsuarios();
        this.nuevoUsuario = { nombre: '', cedula: '', edad: '', email: '', password: '', rol: '', area_id: '' };
        this.cerrarModal('modalNuevoUsuario');
        Swal.fire({
          icon: 'success',
          title: '¡Usuario creado!',
          text: 'El usuario fue creado exitosamente',
          confirmButtonColor: '#1a237e',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.mensaje || 'Error al crear usuario',
          confirmButtonColor: '#1a237e'
        });
      }
    });
  }

  actualizarUsuario() {
    if (!this.validarFormularioEditar()) return;

    this.usuariosService.actualizarUsuario(this.usuarioSeleccionado.id, this.usuarioSeleccionado).subscribe({
      next: () => {
        this.cargarUsuarios();
        this.usuarioSeleccionado = null;
        this.cerrarModal('modalEditarUsuario');
        Swal.fire({
          icon: 'success',
          title: '¡Usuario actualizado!',
          text: 'Los cambios fueron guardados exitosamente',
          confirmButtonColor: '#1a237e',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.mensaje || 'Error al actualizar usuario',
          confirmButtonColor: '#1a237e'
        });
      }
    });
  }

  eliminarUsuario() {
    Swal.fire({
      icon: 'warning',
      title: '¿Estás seguro?',
      text: `¿Deseas eliminar a ${this.usuarioSeleccionado.nombre}? Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonColor: '#c62828',
      cancelButtonColor: '#666',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.usuariosService.eliminarUsuario(this.usuarioSeleccionado.id).subscribe({
          next: () => {
            this.cargarUsuarios();
            this.usuarioSeleccionado = null;
            Swal.fire({
              icon: 'success',
              title: '¡Eliminado!',
              text: 'El usuario fue eliminado exitosamente',
              confirmButtonColor: '#1a237e',
              timer: 1500,
              showConfirmButton: false
            });
          },
          error: (err) => {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: err.error?.mensaje || 'Error al eliminar usuario',
              confirmButtonColor: '#1a237e'
            });
          }
        });
      }
    });
  }

  getInicialNombre(nombre: string): string {
    return nombre ? nombre.charAt(0).toUpperCase() : '?';
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}