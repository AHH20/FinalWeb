import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmployeesToolbar } from '../../components/employees-toolbar/employees-toolbar';
import { EmployeeForm } from '../../components/employee-form/employee-form';
import { EmployeesTable } from '../../components/employees-table/employees-table';
import { Employee } from '../../services/employees.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';
import { EmployeesService } from '../../services/employees.service';

@Component({
  selector: 'app-employees-page',
  standalone: true,
  imports: [
    CommonModule,
    EmployeesToolbar,
    EmployeesTable,
    EmployeeForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './employees-page.html',
  styleUrl: './employees-page.css',
})
export class EmployeesPage {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  selectedEmployee: Employee = this.getEmptyEmployee();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  // Modal eliminar
  showDeleteModal = false;
  employeeToDelete: Employee | null = null;
  private refreshInterval: any;

  constructor(private empleadosService: EmployeesService) {}

  ngOnInit() {
    this.loadEmployees();

    // Recarga automática cada 30 segundos
    this.refreshInterval = setInterval(() => {
      this.loadEmployees();
    }, 3000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadEmployees() {
    this.empleadosService.getEmpleados().subscribe({
      next: (data) => {
        this.employees = data;
        this.filteredEmployees = [...this.employees];
      },
      error: () => {
        this.employees = [];
        this.filteredEmployees = [];
      },
    });
  }

  onSearch(searchTerm: string) {
    if (!searchTerm.trim()) {
      this.filteredEmployees = [...this.employees];
      return;
    }
    const term = searchTerm.toLowerCase();
    this.filteredEmployees = this.employees.filter(
      (e) =>
        e.nombre.toLowerCase().includes(term) ||
        e.apellido_paterno.toLowerCase().includes(term) ||
        e.curp.toLowerCase().includes(term),
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedEmployee = this.getEmptyEmployee();
    this.showForm = true;
  }

  openEditForm(employee: Employee) {
    this.formMode = 'edit';
    this.selectedEmployee = { ...employee };
    this.showForm = true;
  }

  saveEmployee(employee: Employee) {
    if (this.formMode === 'create') {
      this.empleadosService.createEmpleado(employee).subscribe({
        next: (nuevo) => {
          this.loadEmployees();
          this.closeForm();
        },
        error: (err) => console.error('Error al crear:', err),
      });
    } else {
      if (employee.claveEmpleado) {
        this.empleadosService.updateEmpleado(employee.claveEmpleado, employee).subscribe({
          next: () => {
            this.loadEmployees();
            this.closeForm();
          },
          error: (err) => console.error('Error al actualizar:', err),
        });
      }
    }
  }

  // Abre modal de confirmación
  deleteEmployee(employee: Employee) {
    this.employeeToDelete = employee;
    this.showDeleteModal = true;
  }

  // Confirma eliminación
  confirmDelete() {
    if (this.employeeToDelete?.claveEmpleado) {
      this.empleadosService.deleteEmpleado(this.employeeToDelete.claveEmpleado).subscribe({
        next: () => {
          this.loadEmployees();
          this.showDeleteModal = false;
          this.employeeToDelete = null;
        },
        error: (err) => console.error('Error al eliminar:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.employeeToDelete = null;
  }

  closeForm() {
    this.showForm = false;
    this.selectedEmployee = this.getEmptyEmployee();
  }

  private getEmptyEmployee(): Employee {
    return {
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      telefono: '',
      curp: '',
      estado: true,
    };
  }
}
