import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Product {
  claveProducto?: string;
  nombre: string;
  descripcion: string;
  precio: number;
  cantidad: number;
  imagenUrl?: string;
  imagenFile?: File;
  margen_ganancia: number;
  precio_venta: number;
  codigo_barras: string;
  tipo_producto: string;
  claveCategoria: string;
  claveUnidadMedida: string;
  claveUnidadVenta: string;
  claveProveedor: string;
  presentacion: string;
  caducidad: boolean;
  estado: boolean;
}

@Component({
  selector: 'app-products-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products-form.html',
  styleUrls: ['./products-form.css'],
})
export class ProductsForm {
  @Input() product: Product = this.getEmpty();
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  @Output() save = new EventEmitter<Product>();
  @Output() close = new EventEmitter<void>();

  errores: { [key: string]: string } = {};

  onSubmit() {
    this.errores = {};

    if (!this.product.nombre?.trim())
      this.errores['nombre'] = 'El nombre es obligatorio.';

    if (!this.product.descripcion?.trim())
      this.errores['descripcion'] = 'La descripción es obligatoria.';

    if (!this.product.precio || this.product.precio <= 0)
      this.errores['precio'] = 'El precio debe ser mayor a 0.';

    if (
      this.product.cantidad === null ||
      this.product.cantidad === undefined ||
      this.product.cantidad < 0
    )
      this.errores['cantidad'] = 'La cantidad no puede ser negativa.';

    if (
      this.product.margen_ganancia === null ||
      this.product.margen_ganancia === undefined ||
      this.product.margen_ganancia < 1.0 ||
      this.product.margen_ganancia > 3.0
    )
      this.errores['margen_ganancia'] = 'El margen debe estar entre 1.0 y 3.0.';

    if (!this.product.precio_venta || this.product.precio_venta <= 0)
      this.errores['precio_venta'] = 'El precio de venta debe ser mayor a 0.';
    else if (this.product.precio_venta < this.product.precio)
      this.errores['precio_venta'] = `El precio de venta ($${this.product.precio_venta}) no puede ser menor al costo ($${this.product.precio}).`;

    if (!this.product.tipo_producto)
      this.errores['tipo_producto'] = 'Selecciona un tipo de producto.';

    if (!this.product.claveCategoria?.trim())
      this.errores['claveCategoria'] = 'La clave de categoría es obligatoria.';

    if (!this.product.claveUnidadMedida?.trim())
      this.errores['claveUnidadMedida'] = 'La clave de unidad de medida es obligatoria.';

    if (!this.product.claveUnidadVenta?.trim())
      this.errores['claveUnidadVenta'] = 'La clave de unidad de venta es obligatoria.';

    if (this.product.tipo_producto !== 'Individual' && !this.product.claveProveedor?.trim())
      this.errores['claveProveedor'] = 'La clave del proveedor es obligatoria.';

    if (this.mode === 'create') {
      if (this.product.tipo_producto !== 'Individual' && !this.product.presentacion?.trim())
        this.errores['presentacion'] = 'La presentación es obligatoria.';

      if (!this.product.imagenFile)
        this.errores['imagen'] = 'Debes seleccionar una imagen.';
    }

    if (Object.keys(this.errores).length > 0) return;

    this.save.emit(this.product);
  }

  onClose() {
    this.errores = {};
    this.close.emit();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.product.imagenFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.product.imagenUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  private getEmpty(): Product {
    return {
      claveProducto: '',
      nombre: '',
      descripcion: '',
      precio: 0,
      cantidad: 0,
      imagenUrl: '',
      imagenFile: undefined,
      margen_ganancia: 1.3,
      precio_venta: 0,
      codigo_barras: '',
      tipo_producto: '',
      claveCategoria: '',
      claveUnidadMedida: '',
      claveUnidadVenta: '',
      claveProveedor: '',
      presentacion: '',
      caducidad: false,
      estado: true,
    };
  }
}