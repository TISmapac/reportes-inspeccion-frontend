import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ReportesService } from '../../../core/services/reportes.service';
import { Reporte } from '../../../core/models/reporte';
import { Foto, Inspector } from '../../../core/models/catalogos';

@Component({
  selector: 'app-reporte-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './reporte-view.component.html',
  styleUrl: './reporte-view.component.css',
})
export class ReporteViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private reportesService = inject(ReportesService);
  private toastr = inject(ToastrService);

  reporte: Reporte | null = null;
  inspectores: Inspector[] = [];
  fotos: Foto[] = [];
  loading = true;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading = false;
      return;
    }

    this.reportesService.getReporte(id).subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          this.reporte = rows[0];
          // Inspectores distintos a partir de las filas con join
          const vistos = new Set<number>();
          this.inspectores = rows
            .filter((r) => r.inspector_id && !vistos.has(r.inspector_id) && vistos.add(r.inspector_id))
            .map((r) => ({ id: r.inspector_id as number, nombre: r.inspector as string }));
        }
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudo cargar el reporte');
        this.loading = false;
      },
    });

    this.reportesService.getFotosByReporte(id).subscribe({
      next: (res) => {
        this.fotos = Array.isArray(res) ? res : [];
      },
    });
  }
}
