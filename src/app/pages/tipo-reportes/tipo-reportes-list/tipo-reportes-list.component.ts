import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { TipoReporteService } from '../../../core/services/tipo-reporte.service';
import { TipoReporte } from '../../../core/models/catalogos';

@Component({
  selector: 'app-tipo-reportes-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './tipo-reportes-list.component.html',
  styleUrl: './tipo-reportes-list.component.css',
})
export class TipoReportesListComponent implements OnInit, OnDestroy {
  private service = inject(TipoReporteService);
  private toastr = inject(ToastrService);

  tipos: TipoReporte[] = [];
  loading = false;

  pageSize = 10;
  page = 1;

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
        this.tipos = Array.isArray(res) ? res : [];
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los tipos de reporte');
        this.loading = false;
      },
    });
  }

  eliminar(tipo: TipoReporte): void {
    if (!confirm(`¿Eliminar el tipo de reporte ${tipo.nombre}?`)) return;
    this.service.delete(tipo.id).subscribe({
      next: () => this.toastr.success('Tipo de reporte eliminado correctamente'),
      error: () => this.toastr.error('No se pudo eliminar el tipo de reporte'),
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.tipos.length / this.pageSize));
  }

  get pagina(): TipoReporte[] {
    const start = (this.page - 1) * this.pageSize;
    return this.tipos.slice(start, start + this.pageSize);
  }

  irPagina(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
