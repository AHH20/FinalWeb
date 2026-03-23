import { Component, ChangeDetectorRef } from '@angular/core';  // 👈 agrega ChangeDetectorRef
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule, RouterModule, CommonModule],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
})
export class LoginForm {
  loginForm: FormGroup;
  errorMsg = '';
  cargando = false;
  mostrarBienvenida = false;
  nombreUsuario = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private loginService: LoginService,
    private cdr: ChangeDetectorRef   // 👈 inyecta aquí
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      recuerdame: [false],
    });

    this.loginForm.valueChanges.subscribe(() => {
      if (this.errorMsg) this.errorMsg = '';
    });
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.cargando = true;
    this.errorMsg = '';

    const { email, password } = this.loginForm.value;

    this.loginService.login(email, password).subscribe({
      next: (res) => {
        this.loginService.guardarSesion(res.usuario);
        this.cargando = false;
        this.nombreUsuario = res.usuario.nombreUsuario;
        this.mostrarBienvenida = true;
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1500);
      },
      error: (err) => {
        this.cargando = false;
        this.errorMsg = err.status === 401
          ? 'Correo o contraseña incorrectos.'
          : 'Error al conectar con el servidor.';
        this.cdr.detectChanges();   // 👈 esta línea es el fix — fuerza el repintado inmediato
      },
    });
  }
}