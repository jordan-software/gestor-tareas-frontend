import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard {

  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    // Si hay token válido, permite el acceso
    if (this.authService.estaAutenticado()) {
      return true;
    }
    // Si no hay token, redirige al login
    this.router.navigate(['/auth']);
    return false;
  }
}