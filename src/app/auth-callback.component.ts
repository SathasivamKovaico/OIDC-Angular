// Component that handles the redirect callback from IdP
// Step 3: After IdP redirects back with authorization code, oidc-client-ts processes it here.

import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-auth-callback',
  template: '<p>Completing sign-in...</p>'
})
export class AuthCallbackComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  async ngOnInit() {
    try {
      await this.auth.completeLogin();
    } catch (e) {
      console.error('Login callback error', e);
    }
    // Navigate to a protected/home page after login. Adjust if you want to restore original url.
    this.router.navigateByUrl('/');
  }
}
