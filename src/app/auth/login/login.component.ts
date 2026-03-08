import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  cargando: boolean = false;

  constructor(private router: Router, private authService: AuthService) {}

  iniciarSesion() {

    // Validación de campos vacíos
    if (!this.email && !this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos requeridos',
        text: 'Por favor ingresa tu email y contraseña',
        confirmButtonColor: '#1a237e'
      });
      return;
    }

    if (!this.email) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor ingresa tu email',
        confirmButtonColor: '#1a237e'
      });
      return;
    }

    if (!this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor ingresa tu contraseña',
        confirmButtonColor: '#1a237e'
      });
      return;
    }

    // Validación de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      Swal.fire({
        icon: 'error',
        title: 'Email inválido',
        text: 'Por favor ingresa un email válido',
        confirmButtonColor: '#1a237e'
      });
      return;
    }

    // Activamos el indicador de carga
    this.cargando = true;

    this.authService.login(this.email, this.password).subscribe({
      next: (respuesta) => {
        this.authService.guardarSesion(respuesta.token, respuesta.usuario);

        // Alerta de bienvenida
        Swal.fire({
          icon: 'success',
          title: `¡Bienvenido ${respuesta.usuario.nombre}!`,
          text: `Ingresando como ${respuesta.usuario.rol}`,
          confirmButtonColor: '#1a237e',
          timer: 1500, // Se cierra automáticamente en 1.5 segundos
          showConfirmButton: false
        }).then(() => {
          // Redirigimos según el rol
          const rol = respuesta.usuario.rol;
          if (rol === 'administrador') {
            this.router.navigate(['/administrador']);
          } else if (rol === 'gerente') {
            this.router.navigate(['/gerente']);
          } else if (rol === 'empleado') {
            this.router.navigate(['/empleado']);
          }
        });
      },
      error: (err) => {
        this.cargando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error al iniciar sesión',
          text: err.error?.mensaje || 'Credenciales incorrectas',
          confirmButtonColor: '#1a237e'
        });
      }
    });
  }
}