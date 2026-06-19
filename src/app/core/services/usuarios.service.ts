import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UsuarioAdmin {
  id: number;
  nombre: string;
  email: string;
  role_id: number | null;
  role_name: string | null;
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl + 'usuarios-smapac';
  private readonly _refresh$ = new Subject<void>();

  get refresh$(): Subject<void> {
    return this._refresh$;
  }

  getAll(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>(`${this.apiUrl}`);
  }

  create(data: { nombre: string; email: string; password: string; role_id: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}`, data).pipe(tap(() => this._refresh$.next()));
  }

  cambiarPassword(id: number, password: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/password`, { password });
  }

  cambiarRol(id: number, role_id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/role`, { role_id }).pipe(tap(() => this._refresh$.next()));
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(tap(() => this._refresh$.next()));
  }
}
