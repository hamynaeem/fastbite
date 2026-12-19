import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="profile-stage">
      <!-- Ambient refractive light orbs behind the glass card -->
      <div class="ambient-orb orb-primary" aria-hidden="true"></div>
      <div class="ambient-orb orb-amber" aria-hidden="true"></div>
      <div class="ambient-orb orb-emerald" aria-hidden="true"></div>

      <div class="container page-wrap">
        <header class="head-row">
          <div>
            <span class="page-eyebrow">Account Overview</span>
            <h1>My Profile</h1>
          </div>
          <a routerLink="/my-orders" class="glass-pill-btn btn-primary-glass">
            <span>View My Orders</span>
            <span aria-hidden="true">→</span>
          </a>
        </header>

        @if (auth.currentUser(); as user) {
          <section class="liquid-glass-card profile-card" aria-label="User Profile Details">
            <div class="glass-sheen" aria-hidden="true"></div>

            <!-- Profile Identity Header -->
            <div class="profile-top">
              <div class="avatar-ring">
                <div class="avatar">{{ user.name.charAt(0).toUpperCase() }}</div>
                <span class="online-dot" title="Active Member" aria-hidden="true"></span>
              </div>

              <div class="identity-info">
                <div class="name-row">
                  <h2>{{ user.name }}</h2>
                  <span class="glass-role-badge">{{ user.role }}</span>
                </div>
                <p class="member-sub">
                  Member since {{ user.createdAt | date: 'mediumDate' }} · {{ orderService.getByCustomer(user.id).length }} total orders
                </p>
              </div>
            </div>

            <!-- Recessed Frosted Info Grid -->
            <div class="info-grid">
              <div class="glass-info-tile">
                <span class="tile-icon" aria-hidden="true">👤</span>
                <div class="tile-content">
                  <span class="label">Full Name</span>
                  <strong>{{ user.name }}</strong>
                </div>
              </div>

              <div class="glass-info-tile">
                <span class="tile-icon" aria-hidden="true">✉️</span>
                <div class="tile-content">
                  <span class="label">Email Address</span>
                  <strong>{{ user.email }}</strong>
                </div>
              </div>

              <div class="glass-info-tile">
                <span class="tile-icon" aria-hidden="true">📞</span>
                <div class="tile-content">
                  <span class="label">Phone Number</span>
                  <strong [class.muted-val]="!user.phone">{{ user.phone || 'Not provided' }}</strong>
                </div>
              </div>

              <div class="glass-info-tile">
                <span class="tile-icon" aria-hidden="true">📍</span>
                <div class="tile-content">
                  <span class="label">Delivery Address</span>
                  <strong [class.muted-val]="!user.address">{{ user.address || 'Not provided' }}</strong>
                </div>
              </div>

              <div class="glass-info-tile">
                <span class="tile-icon" aria-hidden="true">📅</span>
                <div class="tile-content">
                  <span class="label">Member Since</span>
                  <strong>{{ user.createdAt | date: 'mediumDate' }}</strong>
                </div>
              </div>

              <div class="glass-info-tile highlight-tile">
                <span class="tile-icon" aria-hidden="true">🛍️</span>
                <div class="tile-content">
                  <span class="label">Total Orders</span>
                  <strong>{{ orderService.getByCustomer(user.id).length }} Orders</strong>
                </div>
              </div>
            </div>

            <!-- Tactile Pill Actions -->
            <div class="profile-actions">
              <a routerLink="/menu" class="glass-pill-btn btn-dark-glass">
                Browse Menu
              </a>
              <button type="button" class="glass-pill-btn btn-outline-glass" (click)="auth.logout('/')">
                Logout
              </button>
            </div>
          </section>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .profile-stage {
      position: relative;
      overflow: hidden;
      min-height: 75vh;
    }

    /* Ambient refractive color pools behind the glass */
    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(75px);
      pointer-events: none;
      z-index: 0;
    }

    .orb-primary {
      width: 340px;
      height: 340px;
      top: 40px;
      left: 12%;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 24%, transparent);
    }

    .orb-amber {
      width: 320px;
      height: 320px;
      bottom: 8%;
      right: 16%;
      background: rgba(245, 158, 11, 0.2);
    }

    .orb-emerald {
      width: 280px;
      height: 280px;
      top: 45%;
      right: 8%;
      background: rgba(16, 185, 129, 0.14);
    }

    .page-wrap {
      position: relative;
      z-index: 1;
      max-width: 780px;
      padding: 44px 20px 72px;
    }

    /* Header Row */
    .head-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }

    .page-eyebrow {
      display: block;
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--primary, #ff5a1f);
      margin-bottom: 4px;
    }

    h1 {
      font-size: clamp(1.85rem, 3.5vw, 2.35rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--secondary, #0f172a);
      margin: 0;
    }

    /* Main Liquid Glass Card */
    .liquid-glass-card {
      position: relative;
      overflow: hidden;
      padding: 36px;
      border-radius: 30px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.74) 0%,
        rgba(255, 255, 255, 0.4) 52%,
        rgba(255, 255, 255, 0.58) 100%
      );
      backdrop-filter: blur(26px) saturate(185%);
      -webkit-backdrop-filter: blur(26px) saturate(185%);
      border: 1px solid rgba(255, 255, 255, 0.82);
      box-shadow:
        0 24px 54px -14px rgba(15, 23, 42, 0.14),
        0 4px 14px rgba(15, 23, 42, 0.05),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.98),
        inset 0 -1px 2px rgba(255, 255, 255, 0.42);
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.46) 0%,
        rgba(255, 255, 255, 0.06) 38%,
        transparent 62%
      );
    }

    .profile-top,
    .info-grid,
    .profile-actions {
      position: relative;
      z-index: 2;
    }

    /* Profile Top Identity */
    .profile-top {
      display: flex;
      align-items: center;
      gap: 20px;
      padding-bottom: 26px;
      margin-bottom: 26px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow: 0 1px 0 rgba(15, 23, 42, 0.04);
    }

    .avatar-ring {
      position: relative;
      flex-shrink: 0;
      padding: 4px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 10px 24px color-mix(in srgb, var(--primary, #ff5a1f) 24%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    .avatar {
      width: 66px;
      height: 66px;
      border-radius: 50%;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 84%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      color: #fff;
      font-size: 1.65rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      box-shadow: inset 0 2px 2px rgba(255, 255, 255, 0.7);
    }

    .online-dot {
      position: absolute;
      bottom: 4px;
      right: 4px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #10b981;
      border: 2.5px solid #fff;
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.5);
    }

    .identity-info {
      min-width: 0;
    }

    .name-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 5px;
    }

    .profile-top h2 {
      margin: 0;
      font-size: 1.48rem;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--secondary, #0f172a);
    }

    .glass-role-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 12%, rgba(255, 255, 255, 0.78));
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .member-sub {
      margin: 0;
      font-size: 0.86rem;
      color: var(--text-muted, #64748b);
    }

    /* Recessed Frosted Info Tiles */
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 28px;
    }

    .glass-info-tile {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 15px 16px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.52);
      border: 1px solid rgba(255, 255, 255, 0.82);
      box-shadow:
        inset 0 1px 2px rgba(255, 255, 255, 0.9),
        0 4px 12px rgba(15, 23, 42, 0.03);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.22s ease;
    }

    .glass-info-tile:hover {
      transform: translateY(-2px);
      background: rgba(255, 255, 255, 0.76);
    }

    .highlight-tile {
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 8%, rgba(255, 255, 255, 0.68)),
        rgba(255, 255, 255, 0.55)
      );
    }

    .tile-icon {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 11px;
      font-size: 0.95rem;
      background: rgba(255, 255, 255, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow:
        0 3px 8px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    .tile-content {
      min-width: 0;
    }

    .label {
      display: block;
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--text-muted, #64748b);
      margin-bottom: 3px;
    }

    .glass-info-tile strong {
      display: block;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--secondary, #0f172a);
      word-break: break-word;
    }

    .muted-val {
      color: #94a3b8 !important;
      font-weight: 600 !important;
      font-style: italic;
    }

    /* Tactile Pill Buttons */
    .profile-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding-top: 22px;
      border-top: 1px solid rgba(255, 255, 255, 0.65);
    }

    .glass-pill-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 44px;
      padding: 0 22px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.9rem;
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
      transform: translateY(-2px);
    }

    .glass-pill-btn:active {
      transform: scale(0.97);
    }

    .btn-primary-glass {
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      box-shadow:
        0 8px 20px color-mix(in srgb, var(--primary, #ff5a1f) 36%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.75);
    }

    .btn-dark-glass {
      color: #fff;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.96));
      box-shadow:
        0 8px 20px rgba(15, 23, 42, 0.24),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.35);
    }

    .btn-outline-glass {
      color: #dc2626;
      background: rgba(255, 255, 255, 0.62);
      border-color: rgba(255, 255, 255, 0.88);
      box-shadow:
        0 4px 12px rgba(15, 23, 42, 0.05),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .btn-outline-glass:hover {
      background: rgba(254, 226, 226, 0.75);
      border-color: rgba(248, 113, 113, 0.45);
    }

    @media (max-width: 640px) {
      .page-wrap {
        padding: 28px 16px 56px;
      }
      .liquid-glass-card {
        padding: 26px 20px;
        border-radius: 24px;
      }
      .profile-top {
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
      }
      .info-grid {
        grid-template-columns: 1fr;
      }
      .profile-actions .glass-pill-btn {
        flex: 1;
      }
    }
  `],
})
export class MyProfileComponent {
  auth = inject(AuthService);
  orderService = inject(OrderService);
}