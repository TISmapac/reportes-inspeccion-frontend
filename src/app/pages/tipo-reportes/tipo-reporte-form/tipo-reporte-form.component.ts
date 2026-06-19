import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TipoReporteService } from '../../../core/services/tipo-reporte.service';

@Component({
  selector: 'app-tipo-reporte-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './tipo-reporte-form.component.html',
})
export class TipoReporteFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(TipoReporteService);
  private toastr = inject(ToastrService);

  id: number | null = null;
  loading = false;
  saving = false;

  get esEdicion(): boolean {
    return this.id !== null;
  }

  form = this.fb.group({
    nombre: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.id = idParam ? Number(idParam) : null;
    if (this.esEdicion) {
      this.loading = true;
      this.service.get(this.id!).subscribe({
        next: (res) => {
          const tipo = Array.isArray(res) ? res[0] : res;
          if (tipo) this.form.patchValue({ nombre: tipo.nombre });
          this.loading = false;
        },
        error: () => {
          this.toastr.error('No se pudo cargar el tipo de reporte');
          this.loading = false;
        },
      });
    }
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const nombre = this.form.controls.nombre.value!.trim();
    this.saving = true;

    const obs = this.esEdicion ? this.service.update(this.id!, nombre) : this.service.create(nombre);
    obs.subscribe({
      next: () => {
        this.toastr.success(this.esEdicion ? 'Tipo de reporte actualizado' : 'Tipo de reporte creado correctamente');
        this.router.navigate(['/dashboard/tipo-reportes']);
      },
      error: () => {
        this.saving = false;
        this.toastr.error('No se pudo guardar el tipo de reporte');
      },
    });
  }
}
