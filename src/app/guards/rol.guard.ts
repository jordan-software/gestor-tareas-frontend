import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RolGuard {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    // Verificamos primero si hay token
    if (!this.authService.estaAutenticado()) {
      this.router.navigate(['/auth']);
      return false;
    }

    // Obtenemos el rol requerido definido en la ruta
    const rolRequerido = route.data['rol'];
    const rolUsuario = this.authService.getRol();

    // Si el rol coincide, permite el acceso
    if (rolUsuario === rolRequerido) {
      return true;
    }

    // Si el rol no coincide redirige al panel correcto según su rol
    if (rolUsuario === 'administrador') {
      this.router.navigate(['/administrador']);
    } else if (rolUsuario === 'gerente') {
      this.router.navigate(['/gerente']);
    } else if (rolUsuario === 'empleado') {
      this.router.navigate(['/empleado']);
    } else {
      this.router.navigate(['/auth']);
    }

    return false;
  }
}