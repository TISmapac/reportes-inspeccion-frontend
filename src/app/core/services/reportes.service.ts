import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Reporte, ReportesPage } from '../models/reporte';
import { Inspector, TipoReporte, ReporteStatus, Foto } from '../models/catalogos';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private readonly apiUrl = environment.apiUrl;
  private readonly _refresh$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  /** Se emite tras crear/editar/eliminar para refrescar la lista */
  get refresh$(): Subject<void> {
    return this._refresh$;
  }

  // ---- Reportes ----
  getReportes(page = 1, pageSize = 50): Observable<ReportesPage> {
    return this.http.get<ReportesPage>(
      `${this.apiUrl}reportes?page=${page}&page_size=${pageSize}`
    );
  }

  getReporte(id: number): Observable<Reporte[]> {
    return this.http.get<Reporte[]>(`${this.apiUrl}reportes/${id}`);
  }

  /** Detalle plano para exportación/estadísticas, filtrado por rango de fechas */
  getExport(desde: string, hasta: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}reportes/export?desde=${desde}&hasta=${hasta}`);
  }

  /** Busca por 'folio' o 'contrato' */
  getReportesByCriterio(criterio: 'folio' | 'contrato', valor: string | number): Observable<Reporte[]> {
    return this.http.get<Reporte[]>(`${this.apiUrl}reportes/criterio/${criterio}/id/${valor}`);
  }

  getInspectoresByReporte(id: number): Observable<Inspector[]> {
    return this.http.get<Inspector[]>(`${this.apiUrl}reportes/inspectores/${id}`);
  }

  createReporte(reporte: any): Observable<any> {
    return this.http.post(`${this.apiUrl}reportes`, reporte).pipe(tap(() => this._refresh$.next()));
  }

  updateReporte(id: number, reporte: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}reportes/${id}`, reporte).pipe(tap(() => this._refresh$.next()));
  }

  deleteReporte(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}reportes/${id}`).pipe(tap(() => this._refresh$.next()));
  }

  // ---- Catálogos ----
  getInspectores(): Observable<Inspector[]> {
    return this.http.get<Inspector[]>(`${this.apiUrl}inspectores`);
  }

  getTipoReportes(): Observable<TipoReporte[]> {
    return this.http.get<TipoReporte[]>(`${this.apiUrl}tipoReporte`);
  }

  getReporteStatus(): Observable<ReporteStatus[]> {
    return this.http.get<ReporteStatus[]>(`${this.apiUrl}reporteStatus`);
  }

  // ---- Fotos ----
  getFotosByReporte(id: number): Observable<Foto[]> {
    return this.http.get<Foto[]>(`${this.apiUrl}reportesFoto/fotos/${id}`);
  }

  deleteFoto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}reportesFoto/${id}`);
  }
}
