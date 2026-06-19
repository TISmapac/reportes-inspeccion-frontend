import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { UsuariosService, UsuarioAdmin } from '../../../core/services/usuarios.service';

@Component({
  selector: 'app-usuarios-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './usuarios-list.component.html',
})
export class UsuariosListComponent implements OnInit, OnDestroy {
  private service = inject(UsuariosService);
  private toastr = inject(ToastrService);

  usuarios: UsuarioAdmin[] = [];
  loading = false;

  roles = [
    { id: 1, nombre: 'ADMIN' },
    { id: 2, nombre: 'EDITOR' },
    { id: 3, nombre: 'READER' },
  ];

  // Cambio de contraseña inline
  editandoPasswordId: number | null = null;
  nuevaPassword = '';

  private sub?: Subscription;

  ngOnInit(): void {
    this.cargar();
    this.sub = this.service.refresh$.subscribe(() => this.cargar());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  cargar(): void {
    this.loading = true;
    this.service.getAll().subscribe({
      next: (res) => {
        this.usuarios = Array.isArray(res) ? res : [];
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los usuarios');
        this.loading = false;
      },
    });
  }

  cambiarRol(u: UsuarioAdmin, role_id: number): void {
    this.service.cambiarRol(u.id, Number(role_id)).subscribe({
      next: () => this.toastr.success(`Rol de ${u.nombre} actualizado`),
      error: () => this.toastr.error('No se pudo cambiar el rol'),
    });
  }

  abrirPassword(u: UsuarioAdmin): void {
    this.editandoPasswordId = u.id;
    this.nuevaPassword = '';
  }

  cancelarPassword(): void {
    this.editandoPasswordId = null;
    this.nuevaPassword = '';
  }

  guardarPassword(u: UsuarioAdmin): void {
    if (!this.nuevaPassword || this.nuevaPassword.length < 4) {
      this.toastr.warning('La contraseña debe tener al menos 4 caracteres');
      return;
    }
    this.service.cambiarPassword(u.id, this.nuevaPassword).subscribe({
      next: () => {
        this.toastr.success(`Contraseña de ${u.nombre} actualizada`);
        this.cancelarPassword();
      },
      error: () => this.toastr.error('No se pudo cambiar la contraseña'),
    });
  }

  eliminar(u: UsuarioAdmin): void {
    if (!confirm(`¿Eliminar al usuario ${u.nombre} (${u.email})?`)) return;
    this.service.delete(u.id).subscribe({
      next: () => this.toastr.success('Usuario eliminado correctamente'),
      error: (err) => this.toastr.error(err?.error?.msg || 'No se pudo eliminar el usuario'),
    });
  }
}
