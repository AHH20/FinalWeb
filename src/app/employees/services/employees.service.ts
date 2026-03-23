import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Employee {
  claveEmpleado?: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  telefono: string;
  curp: string;
  estado?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class EmployeesService {
  private apiUrl = 'http://localhost:5027/api/Empleado';

  constructor(private http: HttpClient) {}

  createEmpleado(emp: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, emp);
  }

  getEmpleados(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  // ✅ URL corregida
  updateEmpleado(claveEmpleado: string, emp: Employee): Observable<any> {
    return this.http.put(`${this.apiUrl}/actualizarEmpleado/${claveEmpleado}`, emp);
  }

  // ✅ URL corregida — ojo el controlador no tiene / antes de la clave
  deleteEmpleado(claveEmpleado: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/eliminarEmpleado${claveEmpleado}`);
  }
}
