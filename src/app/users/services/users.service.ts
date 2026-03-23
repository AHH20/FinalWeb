import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface User {
  usuarioid?: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  telefono: string;
  correo: string;
  contrasena?: string;
  rol: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private apiUrl = 'http://localhost:5027/api/Usuario';

  constructor(private http: HttpClient) {}

  getUsuarios(): Observable<User[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(data => data.map(u => this.fromAPI(u)))
    );
  }

  createUsuario(user: User): Observable<any> {
    return this.http.post(this.apiUrl, this.toDTO(user));
  }

  updateUsuario(id: string, user: User): Observable<any> {
    return this.http.put(`${this.apiUrl}/putUsuarios/${id}`, this.toDTO(user));
  }

  deleteUsuario(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deleteUsuarios/${id}`);
  }

  // API → interfaz Angular
  private fromAPI(u: any): User {
    return {
      usuarioid:      u.usuarioId,
      nombre:         u.nombreUsuario,
      apellidoPaterno: u.apellidoPaterno,
      apellidoMaterno: u.apellidoMaterno,
      telefono:       u.telefono,
      correo:         u.correoElectronico,
      rol:            u.rol,
    };
  }

  // Angular → DTO backend
  private toDTO(user: User) {
    const dto: any = {
      NombreUsuario:      user.nombre,
      ApellidoPaterno:    user.apellidoPaterno,
      ApellidoMaterno:    user.apellidoMaterno,
      Telefono:           user.telefono,
      CorreoElectronico:  user.correo,
      Rol:                user.rol,
    };
    if (user.contrasena) dto.Contrasena = user.contrasena;
    return dto;
  }
}