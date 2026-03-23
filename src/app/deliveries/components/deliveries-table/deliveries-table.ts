import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Delivery } from '../../services/deliveries.service';

@Component({
  selector: 'app-deliveries-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './deliveries-table.html',
  styleUrl: './deliveries-table.css',
})
export class DeliveriesTable {
  @Input() deliveries: Delivery[] = [];
  @Output() edit = new EventEmitter<Delivery>();
  @Output() delete = new EventEmitter<Delivery>();

  isDetailOpen = false;
  selectedDeliveryDetail: Delivery | null = null;

  onEdit(delivery: Delivery) { this.edit.emit(delivery); }
  onDelete(delivery: Delivery) { this.delete.emit(delivery); }

  onViewDetail(delivery: Delivery) {
    this.selectedDeliveryDetail = delivery;
    this.isDetailOpen = true;
  }

  closeDetail() {
    this.isDetailOpen = false;
    this.selectedDeliveryDetail = null;
  }

  getBadgeClass(tipo: string): string {
    switch (tipo) {
      case 'Pedido':            return 'badge-pedido';
      case 'PromocionPagada':   return 'badge-pagada';
      case 'PromocionRegalada': return 'badge-regalada';
      default:                  return '';
    }
  }
}