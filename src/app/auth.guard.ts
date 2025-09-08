// AuthGuard: protects routes; if not authenticated triggers login redirect.
// Step 3: We'll use it on any route needing auth.

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.user();
  if (user && !user.expired) {
    return true; // already authenticated
  }

  // Not authenticated -> start login flow
  await auth.login();
  return false; // navigation will be interrupted; IdP redirect begins
};
