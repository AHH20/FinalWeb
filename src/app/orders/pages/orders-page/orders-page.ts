import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrdersToolbar } from '../../components/orders-toolbar/orders-toolbar';
import { OrdersTable } from '../../components/orders-table/orders-table';
import { OrderForm } from '../../components/order-form/order-form';
import { Order, OrdersService } from '../../services/orders.service';

import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    CommonModule,
    OrdersToolbar,
    OrdersTable,
    OrderForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.css',
})
export class OrdersPage implements OnInit, OnDestroy {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedOrder: Order = this.getEmptyOrder();
  isFormOpen = false;
  isEditMode = false;

  showDeleteModal = false;
  orderToDelete: Order | null = null;

  private refreshInterval: any;

  constructor(private ordersService: OrdersService) {}

  ngOnInit() {
    this.loadOrders();
    this.refreshInterval = setInterval(() => this.loadOrders(), 30000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadOrders() {
    this.ordersService.getPedidos().subscribe({
      next: (data) => {
        this.orders = data;
        this.filteredOrders = [...data];
      },
      error: () => {
        this.orders = [];
        this.filteredOrders = [];
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) { this.filteredOrders = [...this.orders]; return; }
    const t = term.toLowerCase();
    this.filteredOrders = this.orders.filter(
      (o) =>
        o.clavepedido?.toLowerCase().includes(t) ||
        o.estado.toLowerCase().includes(t) ||
        o.tipopedido.toLowerCase().includes(t) ||
        o.claveproveedor.toLowerCase().includes(t) ||
        o.claveempleado.toLowerCase().includes(t)
    );
  }

  openForm() {
    this.isEditMode = false;
    this.selectedOrder = this.getEmptyOrder();
    this.isFormOpen = true;
  }

  editOrder(order: Order) {
    this.isEditMode = true;
    this.selectedOrder = { ...order };
    this.isFormOpen = true;
  }

  saveOrder(order: Order) {
    if (!this.isEditMode) {
      this.ordersService.createPedido(order).subscribe({
        next: () => { this.loadOrders(); this.closeForm(); },
        error: (err) => console.error('Error al crear pedido:', err),
      });
    } else {
      if (order.clavepedido) {
        this.ordersService.updatePedido(order.clavepedido, order).subscribe({
          next: () => { this.loadOrders(); this.closeForm(); },
          error: (err) => console.error('Error al actualizar pedido:', err),
        });
      }
    }
  }

  deleteOrder(order: Order) {
    this.orderToDelete = order;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.orderToDelete?.clavepedido) {
      this.ordersService.deletePedido(this.orderToDelete.clavepedido).subscribe({
        next: () => {
          this.loadOrders();
          this.showDeleteModal = false;
          this.orderToDelete = null;
        },
        error: (err) => console.error('Error al eliminar pedido:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.orderToDelete = null;
  }

  closeForm() {
    this.isFormOpen = false;
    this.selectedOrder = this.getEmptyOrder();
  }

  private getEmptyOrder(): Order {
    return {
      fechapedido: '',
      estado: '',
      observaciones: '',
      claveempleado: '',
      tipopedido: '',
      claveproveedor: '',
      total: 0,
    };
  }
}