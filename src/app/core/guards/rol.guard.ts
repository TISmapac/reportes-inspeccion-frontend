import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Restringe una ruta a los roles indicados.
 * Uso: { path: '...', canActivate: [rolGuard(['ADMIN', 'EDITOR'])] }
 */
export const rolGuard = (rolesPermitidos: string[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.isLoggedIn() && rolesPermitidos.includes(auth.role)) {
      return true;
    }
    // Sin permiso → al listado de reportes (vista por defecto)
    router.navigate(['/dashboard/reportes']);
    return false;
  };
};
