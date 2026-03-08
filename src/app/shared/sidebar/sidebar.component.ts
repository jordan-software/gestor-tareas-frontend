import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Input() nombre: string = '';
  @Input() rol: string = '';
  @Input() menu: any[] = [];

  // Variable para controlar si el sidebar está abierto o cerrado
  sidebarAbierto: boolean = false;

  get inicial(): string {
    return this.nombre ? this.nombre.charAt(0).toUpperCase() : '';
  }

  constructor(private router: Router) {}

  toggleSidebar() {
    this.sidebarAbierto = !this.sidebarAbierto;
  }

  navegar(ruta: string) {
    this.router.navigate([ruta]);
  }

  cerrarSesion() {
    this.router.navigate(['/auth']);
  }
}