import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../services/users.service';

@Component({
  selector: 'app-users-table',
  imports: [CommonModule],
  templateUrl: './users-table.html',
  styleUrl: './users-table.css',
})
export class UsersTable {
  @Input() users: User[] = [];
  @Output() edit = new EventEmitter<User>();
  @Output() delete = new EventEmitter<User>();

  onEdit(user: User) { this.edit.emit(user); }
  onDelete(user: User) { this.delete.emit(user); }
}