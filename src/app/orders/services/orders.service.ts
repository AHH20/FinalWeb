import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Order {
  clavepedido?: string;
  fechapedido: string;
  estado: string;
  observaciones: string;
  claveempleado: string;
  tipopedido: string;
  claveproveedor: string;
  total: number;
  detalles?: DetallePedido[];
}

export interface DetallePedido {
  clavepedido: string;
  claveproducto: string;
  cantidad: number;
  descripcion?: string;
  tipo_detalle: 'Pedido' | 'PromocionPagada' | 'PromocionRegalada';
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private apiUrl = 'http://localhost:5027/api/Pedido';

  constructor(private http: HttpClient) {}

  getPedidos(): Observable<Order[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(data => data.map(p => this.fromAPI(p)))
    );
  }

  createPedido(order: Order): Observable<any> {
    return this.http.post(this.apiUrl, this.toDTO(order));
  }

  updatePedido(clave: string, order: Order): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizarPedido/${clave}`, this.toDTO(order));
  }

  deletePedido(clave: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminarPedido/${clave}`);
  }

  // API → interfaz Angular (camelCase de la API → nombres del frontend)
  private fromAPI(p: any): Order {
    return {
      clavepedido:   p.clavePedido,
      fechapedido:   p.fecha_pedido ? p.fecha_pedido.split('T')[0] : '',
      estado:        p.estado,
      observaciones: p.observaciones,
      claveempleado: p.claveEmpleado,
      tipopedido:    p.tipo_pedido,
      claveproveedor: p.claveProveedor,
      total:         p.total,
      detalles:      p.detalles ?? [],
    };
  }

  // interfaz Angular → DTO que espera el backend
  private toDTO(order: Order) {
    const tipoPedido = order.tipopedido.charAt(0).toUpperCase() +
                       order.tipopedido.slice(1).toLowerCase();
    return {
      fecha_pedido:  new Date(order.fechapedido).toISOString(),
      estado:        order.estado,
      observaciones: order.observaciones,
      ClaveEmpleado: order.claveempleado,
      tipo_pedido:   tipoPedido,
      ClaveProveedor: order.claveproveedor,
      total:         Number(order.total),
    };
  }
}