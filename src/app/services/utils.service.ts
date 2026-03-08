import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  // Retorna el estilo del badge según el estado de la tarea
  getEstiloEstado(estado: string): string {
    const estilos: any = {
      'Creada': 'background: #eeeeee; color: #424242;',
      'En Proceso': 'background: #fff8e1; color: #f57f17;',
      'En Revisión': 'background: #e0f7fa; color: #00838f;',
      'Pendiente': 'background: #ffebee; color: #c62828;',
      'Realizando Correcciones': 'background: #e8eaf6; color: #1a237e;',
      'Completada': 'background: #e8f5e9; color: #2e7d32;'
    };
    return estilos[estado] || 'background: #eeeeee; color: #424242;';
  }

  // Retorna el estilo del badge según la prioridad de la tarea
  getEstiloPrioridad(prioridad: string): string {
    const estilos: any = {
      'Alta': 'background: #ffebee; color: #c62828;',
      'Media': 'background: #fff8e1; color: #f57f17;',
      'Baja': 'background: #eeeeee; color: #424242;'
    };
    return estilos[prioridad] || 'background: #eeeeee; color: #424242;';
  }

  // Retorna el ícono según el estado de la tarea
  getIconoEstado(estado: string): string {
    const iconos: any = {
      'Creada': '📝',
      'En Proceso': '⏳',
      'En Revisión': '🔍',
      'Pendiente': '⚠️',
      'Realizando Correcciones': '🔧',
      'Completada': '✅'
    };
    return iconos[estado] || '📋';
  }
}