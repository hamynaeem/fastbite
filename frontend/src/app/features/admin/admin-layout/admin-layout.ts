import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-shell">
      <aside class="sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-brand">
          <span>{{ settingsService.settings().logo }}</span>
          <div>
            <strong>{{ settingsService.settings().name }}</strong>
            <small>Admin Panel</small>
          </div>
        </div>

        <nav class="side-nav">
          <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            📊 Dashboard
          </a>
          <a routerLink="/admin/products" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            🍔 Products
          </a>
          <a routerLink="/admin/categories" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            📂 Categories
          </a>
          <a routerLink="/admin/orders" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            📦 Orders
          </a>
          <a routerLink="/admin/customers" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            👥 Customers
          </a>
          <a routerLink="/admin/settings" routerLinkActive="active" (click)="sidebarOpen.set(false)">
            ⚙️ Settings
          </a>
        </nav>

        <div class="side-footer">
          <a routerLink="/" class="store-link">← View Storefront</a>
          <button class="btn btn-outline btn-sm logout-btn" (click)="auth.logout('/admin/login')">
            Logout
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="top-bar">
          <button class="menu-btn" (click)="sidebarOpen.set(!sidebarOpen())">☰</button>
          <div class="top-right">
            <span>Signed in as <strong>{{ auth.currentUser()?.name }}</strong></span>
          </div>
        </header>

        <main class="content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .admin-shell {
      display: flex;
      min-height: 100vh;
      background: #F3F4F6;
    }
    .sidebar {
      width: 250px;
      background: var(--secondary);
      color: #fff;
      display: flex;
      flex-direction: column;
      padding: 24px 16px;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 8px 24px;
      border-bottom: 1px solid #262626;
      margin-bottom: 20px;
    }
    .sidebar-brand span { font-size: 1.8rem; }
    .sidebar-brand strong { display: block; font-size: 1.15rem; }
    .sidebar-brand small { color: var(--primary); font-weight: 600; font-size: 0.75rem; }
    .side-nav { display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .side-nav a {
      padding: 11px 14px;
      border-radius: 10px;
      color: #D1D5DB;
      font-weight: 500;
      font-size: 0.92rem;
      transition: all 0.2s;
    }
    .side-nav a:hover { background: #262626; color: #fff; }
    .side-nav a.active { background: var(--primary); color: #fff; font-weight: 600; }
    .side-footer {
      border-top: 1px solid #262626;
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .store-link { color: #9CA3AF; font-size: 0.85rem; text-align: center; }
    .store-link:hover { color: #fff; }
    .logout-btn { color: #fff; border-color: #404040; width: 100%; }
    .main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .top-bar {
      height: 60px;
      background: #fff;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }
    .menu-btn {
      display: none;
      background: none;
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 1.2rem;
      cursor: pointer;
    }
    .top-right { font-size: 0.9rem; color: var(--text-muted); margin-left: auto; }
    .content { padding: 28px; flex: 1; }
    @media (max-width: 860px) {
      .menu-btn { display: block; }
      .sidebar {
        position: fixed;
        left: -260px;
        z-index: 200;
        transition: left 0.25s ease;
      }
      .sidebar.open { left: 0; }
    }
  `],
})
export class AdminLayoutComponent {
  auth = inject(AuthService);
  settingsService = inject(SettingsService);
  sidebarOpen = signal(false);
}
