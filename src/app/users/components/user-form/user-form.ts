import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { User } from '../../services/users.service';

@Component({
  selector: 'app-user-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css',
})
export class UserForm implements OnChanges {
  @Input() user: User = this.getEmpty();
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  @Output() save = new EventEmitter<User>();
  @Output() close = new EventEmitter<void>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.buildForm();
  }

  // Cuando cambia el usuario o el modo, reconstruye el form
  ngOnChanges() {
    if (this.form) {
      this.form = this.buildForm();
    }
  }

  private buildForm(): FormGroup {
    return this.fb.group({
      nombre:          [this.user.nombre,          [Validators.required, Validators.minLength(2)]],
      apellidoPaterno: [this.user.apellidoPaterno,  [Validators.required, Validators.minLength(2)]],
      apellidoMaterno: [this.user.apellidoMaterno],
      telefono:        [this.user.telefono,         [Validators.required, Validators.pattern(/^\d{10}$/)]],
      correo:          [this.user.correo,           [Validators.required, Validators.email]],
      contrasena:      [this.user.contrasena,       this.mode === 'create' ? [Validators.required, Validators.minLength(6)] : []],
      rol:             [this.user.rol,              Validators.required],
    });
  }

  // Getters para el template
  get nombre()          { return this.form.get('nombre'); }
  get apellidoPaterno() { return this.form.get('apellidoPaterno'); }
  get telefono()        { return this.form.get('telefono'); }
  get correo()          { return this.form.get('correo'); }
  get contrasena()      { return this.form.get('contrasena'); }
  get rol()             { return this.form.get('rol'); }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // muestra todos los errores si intenta enviar sin llenar
      return;
    }
    this.save.emit({ ...this.user, ...this.form.value });
  }

  onClose() {
    this.form.reset();
    this.close.emit();
  }

  private getEmpty(): User {
    return { nombre: '', apellidoPaterno: '', apellidoMaterno: '', telefono: '', correo: '', contrasena: '', rol: '' };
  }
}