import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Supplier {
  claveProveedor?: string;
  direccion: string;
  telefono: string;
  tipo_proveedor: 'EMPRESA' | 'INDEPENDIENTE';
  estado?: boolean;
  // Empresa
  razonSocial?: string | null;
  rfc?: string | null;
  // Independiente
  nombre?: string | null;
  apellidoPaterno?: string | null;
  apellidoMaterno?: string | null;
  tipoServicio?: string | null;
}

@Injectable({ providedIn: 'root' })
export class SuppliersService {
  private apiUrl = 'http://localhost:5027/api/Proveedor';

  constructor(private http: HttpClient) {}

  getProveedores(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(`${this.apiUrl}/detalle`);
  }

  createProveedor(dto: Supplier): Observable<any> {
    return this.http.post(this.apiUrl, dto);
  }

  updateProveedor(clave: string, dto: Supplier): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizarProveedor/${clave}`, dto);
  }

  deleteProveedor(clave: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminarProveedor/${clave}`);
  }
}