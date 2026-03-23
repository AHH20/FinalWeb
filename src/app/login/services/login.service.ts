import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginResponse {
  mensaje: string;
  usuario: {
    usuarioId: string;
    nombreUsuario: string;
    apellidoPaterno: string;
    apellidoMaterno: string;
    telefono: string;
    correoElectronico: string;
    rol: string;
  };
}

@Injectable({ providedIn: 'root' })
export class LoginService {
  private apiUrl = 'http://localhost:5027/api/Login/login';

  constructor(private http: HttpClient) {}

  login(correo: string, contrasena: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.apiUrl, {
      correoElectronico: correo,
      contrasena: contrasena,
    });
  }

  // Guarda el usuario en sessionStorage
  guardarSesion(usuario: LoginResponse['usuario']) {
    sessionStorage.setItem('usuario', JSON.stringify(usuario));
  }

  // Obtiene el usuario guardado
  getUsuario(): LoginResponse['usuario'] | null {
    const data = sessionStorage.getItem('usuario');
    return data ? JSON.parse(data) : null;
  }

  // Cierra sesión
  logout() {
    sessionStorage.removeItem('usuario');
  }

  // Verifica si hay sesión activa
  isLoggedIn(): boolean {
    return !!sessionStorage.getItem('usuario');
  }
}