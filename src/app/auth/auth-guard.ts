import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '@app/service/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authSvc = inject(Auth);
  const isAuthenticated = authSvc.isAuthenticated;
  return isAuthenticated || router.createUrlTree(['/login']);
};
