import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const roleGuard: CanActivateFn = (route, state) => {
 const router = inject(Router);
  const userdata = sessionStorage.getItem('userdata');

  if (userdata) {
    return true; // Token found, allow access to the requested dashboard screen
  }

  // No session found, intercept and force route back to login screen safely
  router.navigate(['/login']);
  return false;
};
