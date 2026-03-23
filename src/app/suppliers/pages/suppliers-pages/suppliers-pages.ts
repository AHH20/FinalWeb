import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SuppliersToolbar } from '../../components/suppliers-toolbar/suppliers-toolbar';
import { SuppliersForm } from '../../components/suppliers-form/suppliers-form';
import { SuppliersTable } from '../../components/suppliers-table/suppliers-table';
import { Supplier, SuppliersService } from '../../services/suppliers.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-suppliers-pages',
  standalone: true,
  imports: [
    CommonModule,
    SuppliersToolbar,
    SuppliersTable,
    SuppliersForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './suppliers-pages.html',
  styleUrl: './suppliers-pages.css',
})
export class SuppliersPages {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  selectedSupplier: Supplier = this.getEmpty();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  showDeleteModal = false;
  supplierToDelete: Supplier | null = null;

  private refreshInterval: any;

  constructor(private suppliersService: SuppliersService) {}

  ngOnInit() {
    this.loadSuppliers();

    // Recarga automática cada 30 segundos
    this.refreshInterval = setInterval(() => {
      this.loadSuppliers();
    }, 3000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadSuppliers() {
    this.suppliersService.getProveedores().subscribe({
      next: (data) => {
        this.suppliers = data;
        this.filteredSuppliers = [...data];
      },
      error: () => {
        this.suppliers = [];
        this.filteredSuppliers = [];
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) { this.filteredSuppliers = [...this.suppliers]; return; }
    const t = term.toLowerCase();
    this.filteredSuppliers = this.suppliers.filter(
      (s) =>
        s.claveProveedor?.toLowerCase().includes(t) ||
        s.razonSocial?.toLowerCase().includes(t) ||
        s.nombre?.toLowerCase().includes(t) ||
        s.apellidoPaterno?.toLowerCase().includes(t) ||
        s.telefono?.includes(t) ||
        s.rfc?.toLowerCase().includes(t)
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedSupplier = this.getEmpty();
    this.showForm = true;
  }

  openEditForm(supplier: Supplier) {
    this.formMode = 'edit';
    this.selectedSupplier = { ...supplier };
    this.showForm = true;
  }

  saveSupplier(supplier: Supplier) {
    if (this.formMode === 'create') {
      this.suppliersService.createProveedor(supplier).subscribe({
        next: () => { this.loadSuppliers(); this.closeForm(); },
        error: (err) => console.error('Error al crear:', err),
      });
    } else {
      if (supplier.claveProveedor) {
        this.suppliersService.updateProveedor(supplier.claveProveedor, supplier).subscribe({
          next: () => { this.loadSuppliers(); this.closeForm(); },
          error: (err) => console.error('Error al actualizar:', err),
        });
      }
    }
  }

  deleteSupplier(supplier: Supplier) {
    this.supplierToDelete = supplier;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.supplierToDelete?.claveProveedor) {
      this.suppliersService.deleteProveedor(this.supplierToDelete.claveProveedor).subscribe({
        next: () => {
          this.loadSuppliers();
          this.showDeleteModal = false;
          this.supplierToDelete = null;
        },
        error: (err) => console.error('Error al eliminar:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.supplierToDelete = null;
  }

  closeForm() {
    this.showForm = false;
    this.selectedSupplier = this.getEmpty();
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