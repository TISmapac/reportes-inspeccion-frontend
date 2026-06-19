import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UsuarioIntranet } from '../models/catalogos';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = environment.apiUrl;

  /** Usuario actual reactivo (null si no hay sesión) */
  readonly user = signal<UsuarioIntranet | null>(this.readUser());

  constructor(private http: HttpClient) {}

  loginByIntranet(credentials: { email: string; password: string }): Observable<UsuarioIntranet> {
    return this.http
      .post<UsuarioIntranet>(this.apiUrl + 'auth/intranet/login', credentials)
      .pipe(tap((res) => this.setSession(res)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /** Rol del usuario actual (ADMIN | EDITOR | READER) */
  get role(): string {
    return this.user()?.role ?? '';
  }

  /** ADMIN y EDITOR pueden crear/editar/eliminar */
  puedeEditar(): boolean {
    return this.role === 'ADMIN' || this.role === 'EDITOR';
  }

  esAdmin(): boolean {
    return this.role === 'ADMIN';
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private setSession(res: UsuarioIntranet): void {
    if (res?.token) {
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res));
      this.user.set(res);
    }
  }

  private readUser(): UsuarioIntranet | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UsuarioIntranet) : null;
  }
}
