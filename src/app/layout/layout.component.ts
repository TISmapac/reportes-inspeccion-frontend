import { Component, inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent implements OnInit, OnDestroy {
  private renderer = inject(Renderer2);
  private document = inject(DOCUMENT);
  private auth = inject(AuthService);
  private router = inject(Router);

  /** Estado del treeview "Inspección" */
  inspeccionOpen = true;

  get nombre(): string {
    return this.auth.user()?.nombre ?? 'Usuario';
  }

  get rol(): string {
    return this.auth.role;
  }

  get puedeEditar(): boolean {
    return this.auth.puedeEditar();
  }

  get esAdmin(): boolean {
    return this.auth.esAdmin();
  }

  ngOnInit(): void {
    // Clases que AdminLTE espera en el body para el layout fijo y el breakpoint del sidebar
    const body = this.document.body;
    this.renderer.addClass(body, 'layout-fixed');
    this.renderer.addClass(body, 'sidebar-expand-lg');
    this.renderer.addClass(body, 'app-loaded');
    // En pantallas pequeñas el sidebar inicia colapsado
    if (window.innerWidth <= 992) {
      this.renderer.addClass(body, 'sidebar-collapse');
    }
  }

  ngOnDestroy(): void {
    const body = this.document.body;
    ['layout-fixed', 'sidebar-expand-lg', 'app-loaded', 'sidebar-collapse', 'sidebar-open'].forEach(
      (c) => this.renderer.removeClass(body, c)
    );
  }

  /** Replica la lógica de PushMenu de AdminLTE 4 */
  toggleSidebar(): void {
    const body = this.document.body;
    const isMobile = window.innerWidth <= 992;
    if (body.classList.contains('sidebar-collapse')) {
      this.renderer.removeClass(body, 'sidebar-collapse');
      if (isMobile) this.renderer.addClass(body, 'sidebar-open');
    } else {
      this.renderer.removeClass(body, 'sidebar-open');
      this.renderer.addClass(body, 'sidebar-collapse');
    }
  }

  toggleInspeccion(event: Event): void {
    event.preventDefault();
    this.inspeccionOpen = !this.inspeccionOpen;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
