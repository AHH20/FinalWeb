import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DeliveriesToolbar } from '../../components/deliveries-toolbar/deliveries-toolbar';
import { DeliveriesTable } from '../../components/deliveries-table/deliveries-table';
import { DeliveryForm } from '../../components/delivery-form/delivery-form';
import { Delivery, DeliveriesService } from '../../services/deliveries.service';

import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-deliveries-page',
  standalone: true,
  imports: [
    CommonModule,
    DeliveriesToolbar,
    DeliveriesTable,
    DeliveryForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './deliveries-page.html',
  styleUrl: './deliveries-page.css',
})
export class DeliveriesPage implements OnInit, OnDestroy {
  deliveries: Delivery[] = [];
  filteredDeliveries: Delivery[] = [];
  selectedDelivery: Delivery = this.getEmpty();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  showDeleteModal = false;
  deliveryToDelete: Delivery | null = null;

  private refreshInterval: any;

  constructor(private deliveriesService: DeliveriesService) {}

  ngOnInit() {
    this.loadDeliveries();
    this.refreshInterval = setInterval(() => this.loadDeliveries(), 30000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadDeliveries() {
    this.deliveriesService.getEntregas().subscribe({
      next: (data) => {
        this.deliveries = data;
        this.filteredDeliveries = [...data];
      },
      error: () => {
        this.deliveries = [];
        this.filteredDeliveries = [];
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) { this.filteredDeliveries = [...this.deliveries]; return; }
    const t = term.toLowerCase();
    this.filteredDeliveries = this.deliveries.filter(
      (d) =>
        d.claveentrega?.toLowerCase().includes(t) ||
        d.estado.toLowerCase().includes(t) ||
        d.tipo_entrega.toLowerCase().includes(t) ||
        d.clavepedido.toLowerCase().includes(t)
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedDelivery = this.getEmpty();
    this.showForm = true;
  }

  openEditForm(delivery: Delivery) {
    this.formMode = 'edit';
    this.selectedDelivery = { ...delivery };
    this.showForm = true;
  }

  saveDelivery(delivery: Delivery) {
    if (this.formMode === 'create') {
      this.deliveriesService.createEntrega(delivery).subscribe({
        next: () => { this.loadDeliveries(); this.closeForm(); },
        error: (err) => console.error('Error al crear entrega:', err),
      });
    } else {
      if (delivery.claveentrega) {
        this.deliveriesService.updateEntrega(delivery.claveentrega, delivery).subscribe({
          next: () => { this.loadDeliveries(); this.closeForm(); },
          error: (err) => console.error('Error al actualizar entrega:', err),
        });
      }
    }
  }

  deleteDelivery(delivery: Delivery) {
    this.deliveryToDelete = delivery;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.deliveryToDelete?.claveentrega) {
      this.deliveriesService.deleteEntrega(this.deliveryToDelete.claveentrega).subscribe({
        next: () => {
          this.loadDeliveries();
          this.showDeleteModal = false;
          this.deliveryToDelete = null;
        },
        error: (err) => console.error('Error al eliminar entrega:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.deliveryToDelete = null;
  }

  closeForm() {
    this.showForm = false;
    this.selectedDelivery = this.getEmpty();
  }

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