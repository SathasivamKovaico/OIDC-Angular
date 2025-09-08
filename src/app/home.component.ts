import { Component, computed, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Welcome</h1>
    <div *ngIf="(isAuthenticated() && user()) ; else notLogged">
      <p>Logged in as: <strong>{{ displayName() }}</strong></p>
      <p>User id (sub): {{ user()?.profile?.sub }}</p>
      <button (click)="logout()">Logout</button>
    </div>
    <ng-template #notLogged>
      <p>You are not authenticated. (Guard should redirect you automatically if you try to access this page.)</p>
      <button (click)="login()">Login manually</button>
    </ng-template>
  `
})
export class HomeComponent {
  user!: Signal<any>; // simplified typing for learning stage
  isAuthenticated!: Signal<boolean>;
  displayName!: Signal<string>;

  constructor(private auth: AuthService) {
    // Assign signals after injection
    this.user = this.auth.user;
    this.isAuthenticated = this.auth.isAuthenticated;
    this.displayName = computed(() => {
      const u = this.user();
      return (u?.profile as any)?.name || (u?.profile as any)?.preferred_username || '';
    });
  }

  login() { this.auth.login(); }
  logout() { this.auth.logout(); }
}
