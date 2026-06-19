import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { InspectoresService } from '../../../core/services/inspectores.service';
import { Inspector } from '../../../core/models/catalogos';

@Component({
  selector: 'app-inspectores-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inspectores-list.component.html',
  styleUrl: './inspectores-list.component.css',
})
export class InspectoresListComponent implements OnInit, OnDestroy {
  private service = inject(InspectoresService);
  private toastr = inject(ToastrService);

  inspectores: Inspector[] = [];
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
        this.inspectores = Array.isArray(res) ? res : [];
        this.loading = false;
      },
      error: () => {
        this.toastr.error('No se pudieron cargar los inspectores');
        this.loading = false;
      },
    });
  }

  eliminar(insp: Inspector): void {
    if (!confirm(`¿Eliminar al inspector ${insp.nombre}?`)) return;
    this.service.delete(insp.id).subscribe({
      next: () => this.toastr.success('Inspector eliminado correctamente'),
      error: () => this.toastr.error('No se pudo eliminar el inspector'),
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.inspectores.length / this.pageSize));
  }

  get pagina(): Inspector[] {
    const start = (this.page - 1) * this.pageSize;
    return this.inspectores.slice(start, start + this.pageSize);
  }

  irPagina(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
}
