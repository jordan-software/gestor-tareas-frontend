import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TareasService {

  private apiUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  // Genera los headers con el token JWT para rutas protegidas
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  // Obtener todas las tareas (admin)
  getTareas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/tareas`, { headers: this.getHeaders() });
  }

  // Obtener tareas de un empleado específico
  getTareasPorUsuario(usuario_id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tareas/usuario/${usuario_id}`, { headers: this.getHeaders() });
  }

  // Obtener tareas de un área específica (gerente)
  getTareasPorArea(area_id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tareas/area/${area_id}`, { headers: this.getHeaders() });
  }

  // Obtener resumen para dashboard admin
  getResumen(): Observable<any> {
    return this.http.get(`${this.apiUrl}/tareas/resumen`, { headers: this.getHeaders() });
  }

  // Crear nueva tarea
  crearTarea(tarea: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/tareas`, tarea, { headers: this.getHeaders() });
  }

  // Actualizar tarea completa
  actualizarTarea(id: number, tarea: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/tareas/${id}`, tarea, { headers: this.getHeaders() });
  }

  // Cambiar solo el estado (empleado)
  cambiarEstado(id: number, estado: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/tareas/${id}/estado`, { estado }, { headers: this.getHeaders() });
  }

  // Reasignar tarea (gerente)
  reasignarTarea(id: number, asignado_a: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/tareas/${id}/reasignar`, { asignado_a }, { headers: this.getHeaders() });
  }

  // Eliminar tarea
  eliminarTarea(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tareas/${id}`, { headers: this.getHeaders() });
  }
}