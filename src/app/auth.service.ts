// AuthService: wraps oidc-client-ts UserManager for login/logout and user state
// Step 1: Basic skeleton with placeholders. We'll fill TODOs after you supply actual IdP values.

import { Injectable, signal } from '@angular/core';
import { User, UserManager, WebStorageStateStore, UserManagerSettings } from 'oidc-client-ts';
import { IDP_Config } from './idp-config';

// We'll expose a small interface for auth state consumers.
export interface AuthState {
  isAuthenticated: boolean;
  user?: User | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Signals (Angular 16+) for reactive state in components
  private _user = signal<User | null | undefined>(undefined); // undefined = loading, null = not logged in
  user = this._user.asReadonly();

  private _isAuthenticated = signal<boolean>(false);
  isAuthenticated = this._isAuthenticated.asReadonly();

  // We'll lazy-init the manager so we can rebuild if config changes (rare)
  private _userManager?: UserManager;

  // NOTE: Populate these settings (Step 2). Keep the comments to guide you.
  private getSettings(): UserManagerSettings {
    // Using central IDP_Config so values are easy to change in one place.
    return {
      authority: IDP_Config.STS_AUTHORITY,
      client_id: IDP_Config.CLIENT_ID,
      redirect_uri: IDP_Config.CLIENT_ROOT + 'callback', // registered redirect (authorization code -> tokens)
      post_logout_redirect_uri: IDP_Config.CLIENT_ROOT, // after logout
      response_type: 'code', // Authorization Code with PKCE
      scope: IDP_Config.SCOPE, // space-separated scopes from config
      automaticSilentRenew: true,
      silent_redirect_uri: IDP_Config.CLIENT_ROOT + 'assets/html/silent-renew.html',
      loadUserInfo: true,
      userStore: new WebStorageStateStore({ store: window.localStorage }),
      monitorSession: true,
      extraQueryParams: {
        audience: IDP_Config.AUDIENCE // Audience param for API token issuance (if supported by IdP)
      },
      silentRequestTimeoutInSeconds: 1000,
    };
  }

  private get userManager(): UserManager {
    if (!this._userManager) {
      this._userManager = new UserManager(this.getSettings());
      // Try to load existing user from storage on creation
      this._userManager.getUser().then(user => {
        this._user.set(user);
        this._isAuthenticated.set(!!user && !user.expired);
      }).catch(err => console.warn('Load stored user failed', err));

      // Listen to user lifecycle events for reactive updates
      this._userManager.events.addUserLoaded(user => {
        this._user.set(user);
        this._isAuthenticated.set(!!user && !user.expired);
      });
      this._userManager.events.addUserUnloaded(() => {
        this._user.set(null);
        this._isAuthenticated.set(false);
      });
      this._userManager.events.addAccessTokenExpired(() => {
        console.info('Access token expired');
        this._isAuthenticated.set(false);
      });
    }
    return this._userManager;
  }

  // Step 3: Called by a route guard when user not authenticated
  async login(): Promise<void> {
    // This will redirect to IdP, initiating the login process by using clientId, authority, etc.
    await this.userManager.signinRedirect();
  }

  // Step 3: Handle the redirect callback (in callback component)
  async completeLogin(): Promise<User> {
    // This processes the redirect callback from IdP, completes login, and gets user info
    const user = await this.userManager.signinRedirectCallback();
    this._user.set(user);
    this._isAuthenticated.set(true);
    return user;
  }

  // Logout via end_session endpoint
  async logout(): Promise<void> {
    await this.userManager.signoutRedirect();
  }

  async completeLogout(): Promise<void> {
    await this.userManager.signoutRedirectCallback();
    this._user.set(null);
    this._isAuthenticated.set(false);
  }

  // Utility
  getAccessToken(): string | null {
    const u = this._user();
    if (u && !u.expired) return u.access_token;
    return null;
  }
}
