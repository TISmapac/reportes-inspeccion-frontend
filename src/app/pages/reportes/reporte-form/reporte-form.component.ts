import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ReportesService } from '../../../core/services/reportes.service';
import { Inspector, TipoReporte, ReporteStatus, Foto } from '../../../core/models/catalogos';

@Component({
  selector: 'app-reporte-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './reporte-form.component.html',
  styleUrl: './reporte-form.component.css',
})
export class ReporteFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reportesService = inject(ReportesService);
  private toastr = inject(ToastrService);

  id: number | null = null;
  get esEdicion(): boolean {
    return this.id !== null;
  }

  loading = false;
  saving = false;

  // Catálogos
  tipos: TipoReporte[] = [];
  estatus: ReporteStatus[] = [];
  inspectoresCatalogo: Inspector[] = [];

  // Inspectores seleccionados (filas de <select>)
  filasInspectores: (number | null)[] = [];
  private inspectoresOriginales: number[] = [];

  // Evidencia
  nuevasFotos: File[] = []; // archivos a subir
  fotosExistentes: Foto[] = []; // solo en edición

  form = this.fb.group({
    contrato: ['', [Validators.required]],
    folio: ['', [Validators.required]],
    reporte_estatus: [null as number | null, [Validators.required]],
    tipo_orden: [null as number | null, [Validators.required]],
    fecha_reporte: ['', [Validators.required]],
    fecha_realizacion: ['', [Validators.required]],
    descripcion: [''],
    campo_aux1: [''],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.id = idParam ? Number(idParam) : null;

    this.loading = true;
    forkJoin({
      tipos: this.reportesService.getTipoReportes(),
      estatus: this.reportesService.getReporteStatus(),
      inspectores: this.reportesService.getInspectores(),
    }).subscribe({
      next: ({ tipos, estatus, inspectores }) => {
        this.tipos = Array.isArray(tipos) ? tipos : [];
        this.estatus = Array.isArray(estatus) ? estatus : [];
        this.inspectoresCatalogo = Array.isArray(inspectores) ? inspectores : [];
        if (this.esEdicion) {
          this.cargarReporte(this.id!);
        } else {
          this.filasInspectores = [];
          this.loading = false;
        }
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los catálogos');
        this.loading = false;
      },
    });
  }

  private cargarReporte(id: number): void {
    this.reportesService.getReporte(id).subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const r = rows[0];
          this.form.patchValue({
            contrato: String(r.contrato ?? ''),
            folio: String(r.folio ?? ''),
            reporte_estatus: r.estatus_id ?? null,
            tipo_orden: r.reporte_tipo_id ?? null,
            fecha_reporte: (r.fecha_reporte2 ?? '').substring(0, 10),
            fecha_realizacion: (r.fecha_realizacion2 ?? '').substring(0, 10),
            descripcion: r.descripcion ?? '',
            campo_aux1: r.campo_aux1 ?? '',
          });
          // Inspectores distintos
          const vistos = new Set<number>();
          rows.forEach((row) => {
            if (row.inspector_id && !vistos.has(row.inspector_id)) {
              vistos.add(row.inspector_id);
            }
          });
          this.inspectoresOriginales = [...vistos];
          this.filasInspectores = [...vistos];
        }
        this.reportesService.getFotosByReporte(id).subscribe({
          next: (res) => (this.fotosExistentes = Array.isArray(res) ? res : []),
        });
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudo cargar el reporte');
        this.loading = false;
      },
    });
  }

  agregarInspector(): void {
    this.filasInspectores.push(null);
  }

  quitarInspector(index: number): void {
    this.filasInspectores.splice(index, 1);
  }

  onArchivos(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.nuevasFotos = Array.from(input.files);
    }
  }

  private leerComoBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastr.warning('Complete los campos obligatorios');
      return;
    }

    const seleccionados = this.filasInspectores.filter((x): x is number => !!x);
    this.saving = true;

    try {
      if (this.esEdicion) {
        await this.actualizar(seleccionados);
      } else {
        await this.crear(seleccionados);
      }
    } catch {
      this.toastr.error('Ocurrió un error al guardar el reporte');
    } finally {
      this.saving = false;
    }
  }

  private async crear(inspectores: number[]): Promise<void> {
    const fotosBase64 = await Promise.all(this.nuevasFotos.map((f) => this.leerComoBase64(f)));
    const payload = {
      ...this.form.getRawValue(),
      inspectores: inspectores.map((id) => ({ inspector: id })),
      fotos: fotosBase64,
    };
    this.reportesService.createReporte(payload).subscribe({
      next: () => {
        this.toastr.success('Reporte creado correctamente');
        this.router.navigate(['/dashboard/reportes']);
      },
      error: () => this.toastr.error('No se pudo crear el reporte'),
    });
  }

  private async actualizar(inspectores: number[]): Promise<void> {
    const arrInsert = inspectores.filter((x) => !this.inspectoresOriginales.includes(x));
    const arrRemove = this.inspectoresOriginales.filter((x) => !inspectores.includes(x));
    // Las fotos nuevas viajan en base64 dentro del PATCH; el backend las sube a
    // Cloudinary y las asocia por reporte_id (igual que al crear).
    const fotos = await Promise.all(this.nuevasFotos.map((f) => this.leerComoBase64(f)));
    const payload = {
      ...this.form.getRawValue(),
      inspectores, // el backend solo usa la longitud para decidir el flujo
      arrInsert,
      arrRemove,
      fotos,
    };
    this.reportesService.updateReporte(this.id!, payload).subscribe({
      next: () => {
        this.toastr.success('Reporte actualizado correctamente');
        this.router.navigate(['/dashboard/reportes']);
      },
      error: () => this.toastr.error('No se pudo actualizar el reporte'),
    });
  }

  eliminarFotoExistente(foto: Foto): void {
    if (!confirm('¿Eliminar esta evidencia?')) return;
    this.reportesService.deleteFoto(foto.id).subscribe({
      next: () => {
        this.fotosExistentes = this.fotosExistentes.filter((f) => f.id !== foto.id);
        this.toastr.success('Evidencia eliminada');
      },
      error: () => this.toastr.error('No se pudo eliminar la evidencia'),
    });
  }
}
