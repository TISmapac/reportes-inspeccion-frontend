import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { ReportesService } from '../../../core/services/reportes.service';
import { Reporte, Pagination } from '../../../core/models/reporte';

@Component({
  selector: 'app-reportes-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reportes-list.component.html',
  styleUrl: './reportes-list.component.css',
})
export class ReportesListComponent implements OnInit, OnDestroy {
  private reportesService = inject(ReportesService);
  private toastr = inject(ToastrService);

  reportes: Reporte[] = [];
  pagination: Pagination | null = null;
  loading = false;

  pageSize = 50;
  criterio: 'folio' | 'contrato' = 'folio';
  termino = '';
  buscando = false;

  private sub?: Subscription;

  ngOnInit(): void {
    this.cargar(1);
    this.sub = this.reportesService.refresh$.subscribe(() => {
      if (this.buscando) {
        this.buscar();
      } else {
        this.cargar(this.pagination?.currentPage ?? 1);
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  cargar(page: number): void {
    this.loading = true;
    this.reportesService.getReportes(page, this.pageSize).subscribe({
      next: (res) => {
        this.reportes = res.data ?? [];
        this.pagination = res.pagination ?? null;
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los reportes');
        this.loading = false;
      },
    });
  }

  buscar(): void {
    const valor = this.termino.trim();
    if (!valor) {
      this.limpiar();
      return;
    }
    this.loading = true;
    this.buscando = true;
    this.reportesService.getReportesByCriterio(this.criterio, valor).subscribe({
      next: (res) => {
        this.reportes = Array.isArray(res) ? res : [];
        this.pagination = null;
        this.loading = false;
      },
      error: () => {
        this.reportes = [];
        this.loading = false;
        this.toastr.info('Sin resultados para la búsqueda');
      },
    });
  }

  limpiar(): void {
    this.termino = '';
    this.buscando = false;
    this.cargar(1);
  }

  irPagina(page: number): void {
    if (!this.pagination || page < 1 || page > this.pagination.totalPages) return;
    this.cargar(page);
  }

  eliminar(reporte: Reporte): void {
    if (!confirm(`¿Eliminar el reporte con folio ${reporte.folio}? Esta acción no se puede deshacer.`)) {
      return;
    }
    this.reportesService.deleteReporte(reporte.id).subscribe({
      next: () => this.toastr.success('Reporte eliminado correctamente'),
      error: () => this.toastr.error('No se pudo eliminar el reporte'),
    });
  }

  badgeClass(estatus?: string): string {
    const e = (estatus ?? '').toUpperCase();
    if (e.includes('REALIZADO')) return 'text-bg-success';
    if (e.includes('ABIERTO') || e.includes('PENDIENTE')) return 'text-bg-warning';
    if (e.includes('CANCEL')) return 'text-bg-danger';
    return 'text-bg-secondary';
  }

  /** Ventana de páginas alrededor de la actual */
  get paginas(): number[] {
    if (!this.pagination) return [];
    const total = this.pagination.totalPages;
    const actual = this.pagination.currentPage;
    const desde = Math.max(1, actual - 2);
    const hasta = Math.min(total, desde + 4);
    const arr: number[] = [];
    for (let i = Math.max(1, hasta - 4); i <= hasta; i++) arr.push(i);
    return arr;
  }
}
