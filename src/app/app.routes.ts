import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthCallbackComponent } from './auth-callback.component';
import { HomeComponent } from './home.component';

// Step 3: Define routes
// '/' is protected to demonstrate auto-redirect to IdP if not logged in.
// '/callback' handles the redirect URI after login.
export const routes: Routes = [
	{
		path: '',
		component: HomeComponent,
		canActivate: [authGuard]
	},
	{
		path: 'callback',
		component: AuthCallbackComponent
	}
];
