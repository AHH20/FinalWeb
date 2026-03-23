import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Delivery } from '../../services/deliveries.service';

@Component({
  selector: 'app-delivery-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delivery-form.html',
  styleUrl: './delivery-form.css',
})
export class DeliveryForm {
  @Input() delivery: Delivery = this.getEmpty();
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() visible = false;

  @Output() save = new EventEmitter<Delivery>();
  @Output() close = new EventEmitter<void>();

  onSubmit() { this.save.emit(this.delivery); }
  onClose() { this.close.emit(); }

  private getEmpty(): Delivery {
    return {
      fecha_entrega: '',
      estado: '',
      total: 0,
      descripcion: '',
      tipo_entrega: '',
      clavepedido: '',
    };
  }
}