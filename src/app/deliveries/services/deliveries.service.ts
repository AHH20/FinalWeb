import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Delivery {
  claveentrega?: string;
  fecha_entrega: string;
  estado: string;
  total: number;
  descripcion: string;
  tipo_entrega: string;
  clavepedido: string;
  detalles?: DetalleEntrega[];
}

export interface DetalleEntrega {
  claveentrega: string;
  claveproveedor: string;
  claveproducto: string;
  clavecompra: string;
  claveunidadcompra: string;
  cantidad: number;
  preciounitario: number;
  subtotal: number;
  observaciones?: string;
  tipo_detalle: 'Pedido' | 'PromocionPagada' | 'PromocionRegalada';
  extra: boolean;
}

@Injectable({ providedIn: 'root' })
export class DeliveriesService {
  private apiUrl = 'http://localhost:5027/api/Entrega';

  constructor(private http: HttpClient) {}

  getEntregas(): Observable<Delivery[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(data => data.map(d => this.fromAPI(d)))
    );
  }

  createEntrega(delivery: Delivery): Observable<any> {
    return this.http.post(this.apiUrl, this.toDTO(delivery));
  }

  updateEntrega(clave: string, delivery: Delivery): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizarEntrega/${clave}`, this.toDTO(delivery));
  }

  deleteEntrega(clave: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminarEntrega/${clave}`);
  }

  // API → interfaz Angular
  private fromAPI(d: any): Delivery {
    return {
      claveentrega:  d.claveEntrega,
      fecha_entrega: d.fecha_entrega ? d.fecha_entrega.split('T')[0] : '',
      estado:        d.estado,
      total:         d.total,
      descripcion:   d.descripcion,
      tipo_entrega:  d.tipo_entrega,
      clavepedido:   d.clavePedido,
      detalles:      d.detalles ?? [],
    };
  }

  // Angular → DTO backend
  private toDTO(delivery: Delivery) {
    return {
      fecha_entrega: new Date(delivery.fecha_entrega).toISOString(),
      estado:        delivery.estado,
      total:         Number(delivery.total),
      descripcion:   delivery.descripcion,
      tipo_entrega:  delivery.tipo_entrega,
      clavePedido:   delivery.clavepedido,
    };
  }
}