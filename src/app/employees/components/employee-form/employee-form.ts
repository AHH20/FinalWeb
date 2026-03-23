import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Employee } from '../../services/employees.service';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-form.html',
  styleUrls: ['./employee-form.css'],
})
export class EmployeeForm {
  @Input() employee: Employee = {
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    telefono: '',
    curp: '',
    estado: true,
  };

  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  @Output() save = new EventEmitter<Employee>();
  @Output() close = new EventEmitter<void>();

  errores: { [key: string]: string } = {};

  limpiarError(campo: string) {
    if (this.errores[campo]) delete this.errores[campo];
  }

  validarCampos(): boolean {
    this.errores = {};

    if (!this.employee.nombre?.trim())
      this.errores['nombre'] = 'El nombre es obligatorio.';

    if (!this.employee.apellido_paterno?.trim())
      this.errores['apellido_paterno'] = 'El apellido paterno es obligatorio.';

    const telefonoLimpio = this.employee.telefono?.replace(/\D/g, '');
    if (!telefonoLimpio || telefonoLimpio.length !== 10)
      this.errores['telefono'] = 'El teléfono debe tener exactamente 10 dígitos.';

    const curpRegex = /^[A-Z]{4}\d{6}[A-Z]{6}[A-Z0-9]{2}$/;
    if (!this.employee.curp || !curpRegex.test(this.employee.curp.toUpperCase()))
      this.errores['curp'] = 'CURP inválida. Ejemplo: GALJ900101HVZRPN01';

    return Object.keys(this.errores).length === 0;
  }

  onSubmit() {
    if (!this.validarCampos()) return;

    this.employee.telefono = this.employee.telefono.replace(/\D/g, '');
    this.employee.curp = this.employee.curp.toUpperCase();

    this.save.emit(this.employee);
  }

  onClose() {
    this.errores = {};
    this.close.emit();
  }
}