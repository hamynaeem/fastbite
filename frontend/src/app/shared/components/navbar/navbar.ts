import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar-wrap">
      <div class="container">
        <div class="liquid-navbar">
          <div class="glass-sheen" aria-hidden="true"></div>

          <!-- Brand -->
          <a routerLink="/" class="brand" (click)="closeAllMenus()">
            <span class="brand-mark">{{ settingsService.settings().logo }}</span>
            <span class="brand-name">{{ settingsService.settings().name }}</span>
          </a>

          <!-- Center Frosted Pill Navigation -->
          <nav class="nav-links" [class.open]="mobileOpen()" aria-label="Primary Navigation">
            <a
              routerLink="/"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              (click)="closeAllMenus()"
            >
              Home
            </a>
            <a routerLink="/menu" routerLinkActive="active" (click)="closeAllMenus()">
              Menu
            </a>
          </nav>

          <!-- Right Actions -->
          <div class="nav-actions">
            <a
              routerLink="/cart"
              class="glass-pill-btn cart-btn"
              aria-label="Shopping Cart"
              (click)="closeAllMenus()"
            >
              <span class="cart-icon" aria-hidden="true"></span>
              <span class="cart-text">Cart</span>
              @if (cart.totalItems() > 0) {
                <span class="cart-badge">{{ cart.totalItems() }}</span>
              }
            </a>

            @if (auth.isCustomer()) {
              <div class="user-pill">
                <span class="user-dot" aria-hidden="true"></span>
                <span class="user-name">{{ auth.currentUser()?.name?.split(' ')?.[0] }}</span>
              </div>
            } @else if (auth.isAdmin()) {
              <a routerLink="/admin/dashboard" class="glass-pill-btn btn-dark-glass" (click)="closeAllMenus()">
                Admin Panel
              </a>
            }

            <!-- 3-Dot Liquid Glass Account & Portal Menu -->
            <div class="more-menu-wrap">
              <button
                type="button"
                class="glass-pill-btn dots-btn"
                (click)="toggleMoreMenu($event)"
                [class.active]="moreOpen()"
                [attr.aria-expanded]="moreOpen()"
                aria-haspopup="menu"
                aria-label="More account options"
              >
                <span class="dots-icon" aria-hidden="true">
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
              </button>

              @if (moreOpen()) {
                <div class="liquid-dropdown" role="menu" aria-label="Account and Admin links">
                  <div class="dropdown-sheen" aria-hidden="true"></div>

                  <a
                    routerLink="/login"
                    routerLinkActive="active"
                    class="dropdown-item"
                    role="menuitem"
                    (click)="closeAllMenus()"
                  >
                    <span class="item-icon" aria-hidden="true">🔑</span>
                    <span>Sign In</span>
                  </a>

                  <a
                    routerLink="/my-profile"
                    routerLinkActive="active"
                    class="dropdown-item"
                    role="menuitem"
                    (click)="closeAllMenus()"
                  >
                    <span class="item-icon" aria-hidden="true">👤</span>
                    <span>My Profile</span>
                  </a>

                  <a
                    routerLink="/my-orders"
                    routerLinkActive="active"
                    class="dropdown-item"
                    role="menuitem"
                    (click)="closeAllMenus()"
                  >
                    <span class="item-icon" aria-hidden="true">📦</span>
                    <span>My Orders</span>
                  </a>

                  <div class="dropdown-divider" role="separator"></div>

                  <a
                    routerLink="/admin/login"
                    routerLinkActive="active"
                    class="dropdown-item admin-item"
                    role="menuitem"
                    (click)="closeAllMenus()"
                  >
                    <span class="item-icon" aria-hidden="true">🛡️</span>
                    <span>Admin</span>
                  </a>

                  @if (auth.isCustomer() || auth.isAdmin()) {
                    <div class="dropdown-divider" role="separator"></div>
                    <button
                      type="button"
                      class="dropdown-item logout-item"
                      role="menuitem"
                      (click)="handleLogout()"
                    >
                      <span class="item-icon" aria-hidden="true">🚪</span>
                      <span>Logout</span>
                    </button>
                  }
                </div>
              }
            </div>

            <button
              type="button"
              class="glass-pill-btn mobile-toggle"
              (click)="toggleMobileMenu($event)"
              [attr.aria-expanded]="mobileOpen()"
              aria-label="Toggle Menu"
            >
              {{ mobileOpen() ? '✕' : '☰' }}
            </button>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .navbar-wrap {
      padding: 12px 0 6px;
      pointer-events: none;
    }

    .liquid-navbar {
      pointer-events: auto;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 70px;
      padding: 0 16px 0 18px;
      gap: 16px;
      border-radius: 999px;

      background: linear-gradient(
        135deg,
        rgba(218, 112, 112, 0.68) 0%,
        rgba(255, 255, 255, 0.36) 50%,
        rgba(62, 37, 37, 0.52) 100%
      );
      backdrop-filter: blur(24px) saturate(190%);
      -webkit-backdrop-filter: blur(24px) saturate(190%);

      border: 1px solid rgba(255, 255, 255, 0.72);
      box-shadow:
        0 12px 32px -8px rgba(15, 23, 42, 0.12),
        0 2px 6px rgba(15, 23, 42, 0.04),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.95),
        inset 0 -1px 2px rgba(255, 255, 255, 0.4);
      transition: box-shadow 0.3s ease, border-color 0.3s ease;
    }

    .liquid-navbar:hover {
      border-color: rgba(255, 255, 255, 0.9);
      box-shadow:
        0 16px 38px -10px rgba(15, 23, 42, 0.16),
        0 4px 10px rgba(15, 23, 42, 0.05),
        inset 0 1.5px 1px rgba(255, 255, 255, 1),
        inset 0 -1px 2px rgba(255, 255, 255, 0.45);
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.42) 0%,
        rgba(255, 255, 255, 0.04) 45%,
        transparent 100%
      );
    }

    /* Brand */
    .brand {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      font-family: 'Manrope', sans-serif;
      font-weight: 800;
      font-size: 1.28rem;
      color: var(--secondary, #0f172a);
    }

    .brand-mark {
      width: 40px;
      height: 40px;
      display: inline-grid;
      place-items: center;
      border-radius: 14px;
      color: #fff;
      font-size: 1.2rem;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 85%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.55);
      box-shadow:
        0 8px 18px color-mix(in srgb, var(--primary, #ff5a1f) 32%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.75);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .brand:hover .brand-mark {
      transform: scale(1.06) rotate(-3deg);
    }

    .brand-name {
      letter-spacing: -0.5px;
    }

    /* Recessed Glass Track for Links */
    .nav-links {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 5px;
      border-radius: 999px;
      background: rgba(118, 77, 77, 0.38);
      border: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        inset 0 1px 3px rgba(15, 23, 42, 0.05),
        0 1px 0 rgba(255, 255, 255, 0.7);
    }

    .nav-links a {
      text-decoration: none;
      font-weight: 600;
      font-size: 0.87rem;
      color: #fff;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid transparent;
      transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .nav-links a:hover {
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.55);
    }

    .nav-links a.active {
      color: var(--primary, #ff5a1f);
      font-weight: 700;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.92) 0%,
        rgba(255, 255, 255, 0.68) 100%
      );
      border-color: rgba(255, 255, 255, 0.9);
      box-shadow:
        0 4px 12px rgba(15, 23, 42, 0.08),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    /* Right Action Controls */
    .nav-actions {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .glass-pill-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 40px;
      padding: 0 15px;
      border-radius: 999px;
      font-size: 0.86rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition:
        transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.22s ease,
        background 0.22s ease;
    }

    .glass-pill-btn:hover {
      transform: translateY(-1.5px);
    }

    .glass-pill-btn:active {
      transform: scale(0.97);
    }

    /* Frosted Cart Button */
    .cart-btn {
      padding: 0 12px 0 6px;
      background: rgba(255, 255, 255, 0.65);
      color: var(--secondary, #0f172a);
      box-shadow:
        0 4px 12px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .cart-btn:hover {
      background: rgba(255, 255, 255, 0.88);
      box-shadow:
        0 8px 18px rgba(15, 23, 42, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    .cart-icon {
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 14%, rgba(255, 255, 255, 0.7));
      border: 1px solid rgba(255, 255, 255, 0.75);
    }

    .cart-icon::before {
      content: '';
      width: 11px;
      height: 12px;
      border: 1.6px solid var(--primary, #ff5a1f);
      border-top: 0;
      border-radius: 2px 2px 4px 4px;
      box-shadow: 0 -4px 0 -3px var(--primary, #ff5a1f);
    }

    .cart-badge {
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 85%, #ffffff),
        var(--primary, #ff5a1f)
      );
      color: #fff;
      font-size: 0.72rem;
      font-weight: 800;
      min-width: 20px;
      height: 20px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 6px;
      border: 1px solid rgba(255, 255, 255, 0.6);
      box-shadow: 0 3px 8px color-mix(in srgb, var(--primary, #ff5a1f) 38%, transparent);
    }

    .btn-dark-glass {
      color: #fff;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.95));
      box-shadow:
        0 6px 16px rgba(15, 23, 42, 0.25),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.35);
    }

    /* Balanced Customer Pill */
    .user-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 40px;
      padding: 0 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.62);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .user-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 6px #10b981;
    }

    .user-name {
      font-weight: 700;
      font-size: 0.86rem;
      color: var(--secondary, #0f172a);
    }

    /* 3-Dot Button & Frosted Dropdown */
    .more-menu-wrap {
      position: relative;
    }

    .dots-btn {
      width: 40px;
      padding: 0;
      background: rgba(255, 255, 255, 0.68);
      box-shadow:
        0 4px 12px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .dots-btn:hover,
    .dots-btn.active {
      background: rgba(255, 255, 255, 0.95);
      border-color: #fff;
      box-shadow:
        0 8px 18px rgba(15, 23, 42, 0.12),
        inset 0 1px 0 #fff;
    }

    .dots-icon {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3.5px;
    }

    .dots-icon span {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--secondary, #0f172a);
      transition: background 0.2s ease, transform 0.2s ease;
    }

    .dots-btn:hover .dots-icon span,
    .dots-btn.active .dots-icon span {
      background: var(--primary, #ff5a1f);
    }

    .liquid-dropdown {
      position: absolute;
      top: calc(100% + 12px);
      right: 0;
      min-width: 215px;
      padding: 8px;
      border-radius: 22px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: linear-gradient(
        155deg,
        rgba(255, 255, 255, 0.9) 0%,
        rgba(255, 255, 255, 0.76) 100%
      );
      backdrop-filter: blur(28px) saturate(190%);
      -webkit-backdrop-filter: blur(28px) saturate(190%);
      border: 1px solid rgba(255, 255, 255, 0.92);
      box-shadow:
        0 20px 44px -10px rgba(15, 23, 42, 0.2),
        0 4px 12px rgba(15, 23, 42, 0.06),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
      animation: glassDrop 0.2s cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 20;
    }

    .dropdown-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.5) 0%,
        transparent 55%
      );
    }

    .dropdown-item {
      position: relative;
      z-index: 1;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 14px;
      text-decoration: none;
      font-family: inherit;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--secondary, #0f172a);
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dropdown-item:hover {
      background: rgba(255, 255, 255, 0.88);
      border-color: rgba(255, 255, 255, 0.95);
      color: var(--primary, #ff5a1f);
      transform: translateX(2px);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
    }

    .dropdown-item.active {
      color: var(--primary, #ff5a1f);
      font-weight: 700;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 10%, rgba(255, 255, 255, 0.85));
      border-color: rgba(255, 255, 255, 0.95);
    }

    .logout-item {
      color: #dc2626;
    }

    .logout-item:hover {
      color: #b91c1c;
      background: rgba(254, 226, 226, 0.72);
      border-color: rgba(248, 113, 113, 0.35);
    }

    .item-icon {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      display: grid;
      place-items: center;
      font-size: 0.85rem;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: inset 0 1px 0 #fff;
    }

    .dropdown-divider {
      height: 1px;
      margin: 4px 8px;
      background: rgba(15, 23, 42, 0.08);
    }

    .mobile-toggle {
      display: none;
      width: 40px;
      padding: 0;
      font-size: 1.1rem;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.62);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
    }

    @media (max-width: 860px) {
      .navbar-wrap { padding: 8px 0 4px; }
      .liquid-navbar { height: 62px; padding: 0 12px 0 14px; }
      .brand-mark { width: 36px; height: 36px; border-radius: 12px; }
      .brand-name { font-size: 1.12rem; }
      .mobile-toggle { display: inline-flex; }
      .cart-text, .user-pill { display: none; }
      .cart-btn { width: 40px; padding: 0; }

      .nav-links {
        display: none;
        position: absolute;
        top: calc(100% + 10px);
        left: 0;
        right: 0;
        flex-direction: column;
        align-items: stretch;
        padding: 12px;
        gap: 6px;
        border-radius: 24px;
        background: linear-gradient(
          155deg,
          rgba(255, 255, 255, 0.86) 0%,
          rgba(255, 255, 255, 0.68) 100%
        );
        backdrop-filter: blur(28px) saturate(190%);
        -webkit-backdrop-filter: blur(28px) saturate(190%);
        border: 1px solid rgba(255, 255, 255, 0.85);
        box-shadow:
          0 20px 44px -10px rgba(15, 23, 42, 0.18),
          inset 0 1.5px 1px rgba(255, 255, 255, 1);
      }

      .nav-links.open {
        display: flex;
        animation: glassDrop 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .nav-links a {
        color: var(--secondary, #0f172a);
        padding: 11px 16px;
        border-radius: 14px;
      }
    }

    @keyframes glassDrop {
      from {
        opacity: 0;
        transform: translateY(-8px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `],
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  settingsService = inject(SettingsService);
  private el = inject(ElementRef);

  mobileOpen = signal(false);
  moreOpen = signal(false);

  toggleMoreMenu(event: Event): void {
    event.stopPropagation();
    this.mobileOpen.set(false);
    this.moreOpen.update((v) => !v);
  }

  toggleMobileMenu(event: Event): void {
    event.stopPropagation();
    this.moreOpen.set(false);
    this.mobileOpen.update((v) => !v);
  }

  closeAllMenus(): void {
    this.mobileOpen.set(false);
    this.moreOpen.set(false);
  }

  handleLogout(): void {
    this.closeAllMenus();
    this.auth.logout('/');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.el.nativeElement.contains(event.target)) {
      this.closeAllMenus();
    }
  }
}