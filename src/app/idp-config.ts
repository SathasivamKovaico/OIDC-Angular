// Central IdP configuration so it can be reused and kept tidy.
// Fill / adjust values here if environments differ (could later evolve into environment.ts usage).

export interface IIDPConfig {
  CLIENT_ID: string;
  STS_AUTHORITY: string; // Issuer / authority base URL
  AUDIENCE: string;      // API audience (if IdP requires it, e.g., Auth0 / custom)
  SCOPE: string;         // space-delimited scopes list
  CLIENT_ROOT: string;   // Application base (origin + "/")
}

export const IDP_Config: IIDPConfig = {
  CLIENT_ID: 'document360AngularAPP',
  STS_AUTHORITY: 'https://identity.document360.net/',
  AUDIENCE: 'document360Api',
  SCOPE: 'openid email profile customer floikPortal',
  CLIENT_ROOT: `${window.location.protocol}//${window.location.host}/`,
};
