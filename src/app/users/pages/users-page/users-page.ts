import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsersToolbar } from '../../components/users-toolbar/users-toolbar';
import { UsersTable } from '../../components/users-table/users-table';
import { UserForm } from '../../components/user-form/user-form';
import { User, UsersService } from '../../services/users.service';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-users-page',
  imports: [
    CommonModule,
    UsersToolbar,
    UsersTable,
    UserForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './users-page.html',
  styleUrl: './users-page.css',
})
export class UsersPage implements OnInit, OnDestroy {
  users: User[] = [];
  filteredUsers: User[] = [];
  selectedUser: User = this.getEmpty();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  showDeleteModal = false;
  userToDelete: User | null = null;

  private refreshInterval: any;

  constructor(private usersService: UsersService) {}

  ngOnInit() {
    this.loadUsers();
    this.refreshInterval = setInterval(() => this.loadUsers(), 30000);
  }

  ngOnDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  loadUsers() {
    this.usersService.getUsuarios().subscribe({
      next: (data) => {
        this.users = data;
        this.filteredUsers = [...data];
      },
      error: () => {
        this.users = [];
        this.filteredUsers = [];
      },
    });
  }

  onSearch(term: string) {
    if (!term.trim()) { this.filteredUsers = [...this.users]; return; }
    const t = term.toLowerCase();
    this.filteredUsers = this.users.filter(
      (u) =>
        u.nombre.toLowerCase().includes(t) ||
        u.apellidoPaterno.toLowerCase().includes(t) ||
        u.correo.toLowerCase().includes(t) ||
        u.rol.toLowerCase().includes(t)
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedUser = this.getEmpty();
    this.showForm = true;
  }

  openEditForm(user: User) {
    this.formMode = 'edit';
    this.selectedUser = { ...user, contrasena: '' };
    this.showForm = true;
  }

  saveUser(user: User) {
    if (this.formMode === 'create') {
      this.usersService.createUsuario(user).subscribe({
        next: () => { this.loadUsers(); this.closeForm(); },
        error: (err) => console.error('Error al crear usuario:', err),
      });
    } else {
      if (user.usuarioid) {
        this.usersService.updateUsuario(user.usuarioid, user).subscribe({
          next: () => { this.loadUsers(); this.closeForm(); },
          error: (err) => console.error('Error al actualizar usuario:', err),
        });
      }
    }
  }

  deleteUser(user: User) {
    this.userToDelete = user;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.userToDelete?.usuarioid) {
      this.usersService.deleteUsuario(this.userToDelete.usuarioid).subscribe({
        next: () => {
          this.loadUsers();
          this.showDeleteModal = false;
          this.userToDelete = null;
        },
        error: (err) => console.error('Error al eliminar usuario:', err),
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.userToDelete = null;
  }

  closeForm() {
    this.showForm = false;
    this.selectedUser = this.getEmpty();
  }

  private getEmpty(): User {
    return {
      nombre: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      telefono: '',
      correo: '',
      contrasena: '',
      rol: '',
    };
  }
}