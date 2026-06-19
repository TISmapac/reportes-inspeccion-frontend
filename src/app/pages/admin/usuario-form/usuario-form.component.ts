import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UsuariosService } from '../../../core/services/usuarios.service';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './usuario-form.component.html',
})
export class UsuarioFormComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private service = inject(UsuariosService);
  private toastr = inject(ToastrService);

  saving = false;

  roles = [
    { id: 1, nombre: 'ADMIN — acceso total' },
    { id: 2, nombre: 'EDITOR — crea y edita' },
    { id: 3, nombre: 'READER — solo lectura' },
  ];

  form = this.fb.group({
    nombre: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    role_id: [3 as number, [Validators.required]],
  });

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.service.create(this.form.getRawValue() as any).subscribe({
      next: () => {
        this.toastr.success('Usuario creado correctamente');
        this.router.navigate(['/dashboard/admin/usuarios']);
      },
      error: (err) => {
        this.saving = false;
        this.toastr.error(err?.error?.msg || 'No se pudo crear el usuario');
      },
    });
  }
}
