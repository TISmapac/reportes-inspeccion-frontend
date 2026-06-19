import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { InspectoresService } from '../../../core/services/inspectores.service';

@Component({
  selector: 'app-inspector-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './inspector-form.component.html',
})
export class InspectorFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(InspectoresService);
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
          const insp = Array.isArray(res) ? res[0] : res;
          if (insp) this.form.patchValue({ nombre: insp.nombre });
          this.loading = false;
        },
        error: () => {
          this.toastr.error('No se pudo cargar el inspector');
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
        this.toastr.success(this.esEdicion ? 'Inspector actualizado' : 'Inspector creado correctamente');
        this.router.navigate(['/dashboard/inspectores']);
      },
      error: () => {
        this.saving = false;
        this.toastr.error('No se pudo guardar el inspector');
      },
    });
  }
}
