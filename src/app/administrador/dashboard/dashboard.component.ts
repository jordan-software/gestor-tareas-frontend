import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { TareasService } from '../../services/tareas.service';
import { AreasService } from '../../services/areas.service';
import { UsuariosService } from '../../services/usuarios.service';
import { AuthService } from '../../services/auth.service';
import { UtilsService } from '../../services/utils.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {

  @ViewChild('graficoBarras') graficoBarras!: ElementRef;

  menu = [
    { label: '🏠 Panel', ruta: '/administrador', hover: false },
    { label: '🏢 Áreas', ruta: '/administrador/areas', hover: false },
    { label: '👤 Usuarios', ruta: '/administrador/usuarios', hover: false },
    { label: '📋 Tareas', ruta: '/administrador/tareas', hover: false }
  ];

  usuario: any = {};
  resumen: any = {
    total_areas: 0,
    total_usuarios: 0,
    total_tareas: 0,
    completadas: 0,
    pendientes: 0
  };

  areas: any[] = [];
  ultimasTareas: any[] = [];
  tareas: any[] = [];
  usuarios: any[] = [];
  chartBarras: any = null;
  vistaLista: boolean = false;

  // Resumen de estados por área para la tabla
  estadosPorArea: any[] = [];

  constructor(
    private router: Router,
    private tareasService: TareasService,
    private areasService: AreasService,
    private usuariosService: UsuariosService,
    private authService: AuthService,
    public utils: UtilsService
  ) {}

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarResumen();
    this.cargarDatos();
    this.cargarUsuarios();
  }

  ngAfterViewInit() {
    this.vistaLista = true;
  }

  cargarResumen() {
    this.tareasService.getResumen().subscribe({
      next: (data) => { this.resumen = data; },
      error: (err) => { console.error('Error al cargar resumen:', err); }
    });
  }

  // Cargamos áreas y tareas juntos para calcular estados por área
  cargarDatos() {
    this.areasService.getAreas().subscribe({
      next: (areas) => {
        this.areas = areas;
        this.tareasService.getTareas().subscribe({
          next: (tareas) => {
            this.tareas = tareas;
            this.ultimasTareas = tareas.slice(0, 6);
            this.calcularEstadosPorArea();
            if (this.vistaLista) this.generarGraficoBarras();
            // Si la vista ya está lista pero los datos llegaron tarde
            setTimeout(() => this.generarGraficoBarras(), 100);
          },
          error: (err) => { console.error('Error al cargar tareas:', err); }
        });
      },
      error: (err) => { console.error('Error al cargar áreas:', err); }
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

  // Calculamos cuántas tareas hay por estado en cada área
  calcularEstadosPorArea() {
    const estados = ['Creada', 'En Proceso', 'En Revisión', 'Pendiente', 'Realizando Correcciones', 'Completada'];

    this.estadosPorArea = this.areas.map(area => {
      const tareasArea = this.tareas.filter(t => t.area_nombre === area.nombre);
      const conteos: any = {};
      estados.forEach(e => {
        conteos[e] = tareasArea.filter(t => t.estado === e).length;
      });
      return {
        nombre: area.nombre,
        total: tareasArea.length,
        ...conteos
      };
    });
  }

  // Gráfico de barras agrupadas por área con todos los estados
  generarGraficoBarras() {
    if (!this.graficoBarras) return;
    if (this.chartBarras) this.chartBarras.destroy();

    const labels = this.areas.map(a => a.nombre);

    this.chartBarras = new Chart(this.graficoBarras.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Creada',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'Creada').length;
            }),
            backgroundColor: '#e0e0e0',
            borderColor: '#bdbdbd',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'En Proceso',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'En Proceso').length;
            }),
            backgroundColor: '#fff8e1',
            borderColor: '#f57f17',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'En Revisión',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'En Revisión').length;
            }),
            backgroundColor: '#e0f7fa',
            borderColor: '#00838f',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Pendiente',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'Pendiente').length;
            }),
            backgroundColor: '#ffebee',
            borderColor: '#c62828',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Realizando Correcciones',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'Realizando Correcciones').length;
            }),
            backgroundColor: '#e8eaf6',
            borderColor: '#1a237e',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Completada',
            data: this.areas.map(a => {
              return this.tareas.filter(t => t.area_nombre === a.nombre && t.estado === 'Completada').length;
            }),
            backgroundColor: '#e8f5e9',
            borderColor: '#2e7d32',
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 11 }, padding: 10 }
          },
          title: {
            display: false
          }
        },
        scales: {
          x: { stacked: false },
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  getPorcentaje(area: any): number {
    if (area.total_tareas === 0) return 0;
    return Math.round((area.tareas_completadas / area.total_tareas) * 100);
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}