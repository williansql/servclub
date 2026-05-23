import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const expectedRole = route.data['role'];
  const userRole = authService.getUserRole();

  if (authService.isAuthenticated() && userRole === expectedRole) {
    return true;
  }

  // Se estiver logado mas no lugar errado, manda pro dashboard certo
  if (authService.isAuthenticated()) {
    const target = userRole === 'BUSINESS' ? '/business/dashboard' : '/user/dashboard';
    router.navigate([target]);
    return false;
  }

  router.navigate(['/login']);
  return false;
};
