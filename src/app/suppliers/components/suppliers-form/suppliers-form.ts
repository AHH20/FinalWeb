import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Supplier } from '../../services/suppliers.service';

@Component({
  selector: 'app-suppliers-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './suppliers-form.html',
  styleUrl: './suppliers-form.css',
})
export class SuppliersForm implements OnChanges {
  @Input() supplier: Supplier = this.getEmpty();
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  @Output() save = new EventEmitter<Supplier>();
  @Output() close = new EventEmitter<void>();

  errores: { [key: string]: string } = {};

  ngOnChanges() {
    // Al abrir en modo create, tipo por defecto vacío para forzar selección
    if (this.mode === 'create' && this.visible) {
      this.errores = {};
    }
  }

  onTipoChange() {
    // Limpia campos del otro tipo al cambiar
    if (this.supplier.tipo_proveedor === 'EMPRESA') {
      this.supplier.nombre = null;
      this.supplier.apellidoPaterno = null;
      this.supplier.apellidoMaterno = null;
      this.supplier.tipoServicio = null;
    } else {
      this.supplier.razonSocial = null;
      this.supplier.rfc = null;
    }
    this.errores = {};
  }

  validarCampos(): boolean {
    this.errores = {};

    if (!this.supplier.direccion?.trim())
      this.errores['direccion'] = 'La dirección es obligatoria.';

    const tel = this.supplier.telefono?.replace(/\D/g, '');
    if (!tel || tel.length !== 10)
      this.errores['telefono'] = 'El teléfono debe tener exactamente 10 dígitos.';

    if (!this.supplier.tipo_proveedor)
      this.errores['tipo_proveedor'] = 'Selecciona un tipo de proveedor.';

    if (this.supplier.tipo_proveedor === 'EMPRESA') {
      if (!this.supplier.razonSocial?.trim())
        this.errores['razonSocial'] = 'La razón social es obligatoria.';
      if (!this.supplier.rfc?.trim())
        this.errores['rfc'] = 'El RFC es obligatorio.';
    }

    if (this.supplier.tipo_proveedor === 'INDEPENDIENTE') {
      if (!this.supplier.nombre?.trim())
        this.errores['nombre'] = 'El nombre es obligatorio.';
      if (!this.supplier.apellidoPaterno?.trim())
        this.errores['apellidoPaterno'] = 'El apellido paterno es obligatorio.';
      if (!this.supplier.tipoServicio?.trim())
        this.errores['tipoServicio'] = 'El tipo de servicio es obligatorio.';
    }

    return Object.keys(this.errores).length === 0;
  }

  onSubmit() {
    if (!this.validarCampos()) return;
    this.supplier.telefono = this.supplier.telefono.replace(/\D/g, '');
    this.save.emit({ ...this.supplier });
  }

  onClose() {
    this.errores = {};
    this.close.emit();
  }

  private getEmpty(): Supplier {
    return {
      direccion: '',
      telefono: '',
      tipo_proveedor: 'EMPRESA',
      estado: true,
      razonSocial: null,
      rfc: null,
      nombre: null,
      apellidoPaterno: null,
      apellidoMaterno: null,
      tipoServicio: null,
    };
  }
}