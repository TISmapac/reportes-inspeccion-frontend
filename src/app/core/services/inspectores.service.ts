import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Inspector } from '../models/catalogos';

@Injectable({ providedIn: 'root' })
export class InspectoresService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl + 'inspectores';
  private readonly _refresh$ = new Subject<void>();

  get refresh$(): Subject<void> {
    return this._refresh$;
  }

  getAll(): Observable<Inspector[]> {
    return this.http.get<Inspector[]>(`${this.apiUrl}`);
  }

  get(id: number): Observable<Inspector[]> {
    return this.http.get<Inspector[]>(`${this.apiUrl}/${id}`);
  }

  create(nombre: string): Observable<any> {
    return this.http.post(`${this.apiUrl}`, { nombre }).pipe(tap(() => this._refresh$.next()));
  }

  update(id: number, nombre: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, { nombre }).pipe(tap(() => this._refresh$.next()));
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(tap(() => this._refresh$.next()));
  }
}
