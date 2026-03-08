import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AreasService {

  private apiUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  // Obtener todas las áreas
  getAreas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/areas`, { headers: this.getHeaders() });
  }

  // Crear área
  crearArea(area: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/areas`, area, { headers: this.getHeaders() });
  }

  // Actualizar área
  actualizarArea(id: number, area: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/areas/${id}`, area, { headers: this.getHeaders() });
  }

  // Eliminar área
  eliminarArea(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/areas/${id}`, { headers: this.getHeaders() });
  }
}
