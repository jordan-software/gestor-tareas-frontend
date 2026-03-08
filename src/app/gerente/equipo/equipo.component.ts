import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { UsuariosService } from '../../services/usuarios.service';
import { TareasService } from '../../services/tareas.service';
import { AuthService } from '../../services/auth.service';
import { UtilsService } from '../../services/utils.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-equipo',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './equipo.component.html',
  styleUrls: ['./equipo.component.css']
})
export class EquipoComponent implements OnInit, AfterViewInit {

  // Referencia al canvas del gráfico de productividad
  @ViewChild('graficoProductividad') graficoProductividad!: ElementRef;

  menu = [
    { label: '📋 Tareas del Equipo', ruta: '/gerente', hover: false },
    { label: '👥 Mi Equipo', ruta: '/gerente/equipo', hover: false }
  ];

  usuario: any = {};
  empleados: any[] = [];
  tareas: any[] = [];
  empleadoSeleccionado: any = null;
  tareasEmpleado: any[] = [];

  // Guardamos la instancia del gráfico para poder destruirlo y recrearlo
  chartProductividad: any = null;
  vistaLista: boolean = false;

  constructor(
    private router: Router,
    private usuariosService: UsuariosService,
    private tareasService: TareasService,
    private authService: AuthService,
    public utils: UtilsService
  ) { }

  ngOnInit() {
    this.usuario = this.authService.getUsuario();
    this.cargarEquipo();
  }

  // Cuando el HTML ya está listo marcamos la vista como lista
  ngAfterViewInit() {
    this.vistaLista = true;
  }

  // Cargamos empleados del área y sus tareas para calcular estadísticas
  cargarEquipo() {
    this.usuariosService.getUsuarios().subscribe({
      next: (usuarios) => {

        // Filtramos solo empleados que pertenezcan al área del gerente
        const empleadosArea = usuarios.filter((u: any) =>
          u.rol === 'empleado' && u.area_id === this.usuario.area_id
        );

        this.tareasService.getTareasPorArea(this.usuario.area_id).subscribe({
          next: (tareas) => {
            this.tareas = tareas;

            // Por cada empleado calculamos sus estadísticas de tareas
            this.empleados = empleadosArea.map((emp: any) => {
              const tareasEmp = tareas.filter((t: any) =>
                Number(t.asignado_a) === Number(emp.id) ||
                t.asignado_a_nombre === emp.nombre
              );

              const completadas = tareasEmp.filter((t: any) => t.estado === 'Completada').length;
              const total = tareasEmp.length;

              // Calculamos el porcentaje de productividad
              const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;

              return {
                ...emp,
                total_tareas: total,
                en_proceso: tareasEmp.filter((t: any) => t.estado === 'En Proceso').length,
                completadas,
                pendientes: tareasEmp.filter((t: any) => t.estado === 'Pendiente').length,
                porcentaje,
                tareas: tareasEmp
              };
            });

            // Generamos el gráfico después de tener los datos
            setTimeout(() => this.generarGraficoProductividad(), 100);
          },
          error: (err) => { console.error('Error al cargar tareas:', err); }
        });
      },
      error: (err) => { console.error('Error al cargar empleados:', err); }
    });
  }

  // Gráfico de barras horizontales mostrando productividad por empleado
  generarGraficoProductividad() {
    if (!this.graficoProductividad) return;
    if (this.chartProductividad) this.chartProductividad.destroy();

    const nombres = this.empleados.map(e => e.nombre);
    const porcentajes = this.empleados.map(e => e.porcentaje);
    const completadas = this.empleados.map(e => e.completadas);
    const totales = this.empleados.map(e => e.total_tareas);

    // Colores según rendimiento: verde bueno, amarillo regular, rojo bajo
    const colores = porcentajes.map(p => {
      if (p >= 75) return '#e8f5e9';
      if (p >= 50) return '#fff8e1';
      return '#ffebee';
    });

    const bordes = porcentajes.map(p => {
      if (p >= 75) return '#2e7d32';
      if (p >= 50) return '#f57f17';
      return '#c62828';
    });

    this.chartProductividad = new Chart(this.graficoProductividad.nativeElement, {
      type: 'bar',
      data: {
        labels: nombres,
        datasets: [
          {
            label: 'Completadas',
            data: completadas,
            backgroundColor: colores,
            borderColor: bordes,
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: 'Total asignadas',
            data: totales,
            backgroundColor: '#e3f2fd',
            borderColor: '#1565c0',
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: 'y', // Barras horizontales para mejor lectura de nombres
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 11 }, padding: 10 }
          },
          tooltip: {
            callbacks: {
              // Mostramos el porcentaje en el tooltip al pasar el mouse
              afterBody: (items) => {
                const idx = items[0].dataIndex;
                return [`Productividad: ${porcentajes[idx]}%`];
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { stepSize: 1 }
          }
        }
      }
    });
  }

  // Abrimos el detalle de tareas de un empleado específico
  verTareas(empleado: any) {
    this.empleadoSeleccionado = empleado;
    this.tareasEmpleado = empleado.tareas;
  }

  // Color de la barra de progreso según el porcentaje
  getColorProductividad(porcentaje: number): string {
    if (porcentaje >= 75) return '#2e7d32';
    if (porcentaje >= 50) return '#f57f17';
    return '#c62828';
  }

  

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth']);
  }
}