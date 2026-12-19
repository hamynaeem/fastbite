import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer-wrap">
      <div class="container">
        <div class="liquid-footer">
          <!-- Ambient refractive glow orbs & top specular sheen -->
          <div class="ambient-glow glow-primary" aria-hidden="true"></div>
          <div class="ambient-glow glow-secondary" aria-hidden="true"></div>
          <div class="glass-sheen" aria-hidden="true"></div>

          <div class="footer-grid">
            <!-- 1. Brand Column -->
            <div class="footer-brand">
              <a routerLink="/" class="brand-row">
                <span class="logo-badge">{{ settingsService.settings().logo }}</span>
                <h3>{{ settingsService.settings().name }}</h3>
              </a>
              <p class="brand-desc">
                Freshly prepared flame-grilled burgers, stone-baked pizzas, crispy fries, and authentic shawarma delivered hot to your door.
              </p>
              <div class="hours-pill">
                <span class="status-dot" aria-hidden="true"></span>
                <span>Open Daily · 10:00 AM – 11:30 PM</span>
              </div>
            </div>

            <!-- 2. Quick Links -->
            <div class="footer-col">
              <h4>Quick Links</h4>
              <ul class="nav-list">
                <li><a routerLink="/">Home</a></li>
                <li><a routerLink="/menu">Full Menu</a></li>
                <li><a routerLink="/cart">Shopping Cart</a></li>
              </ul>
            </div>

            <!-- 3. Social Links -->
            <div class="footer-col">
              <h4>Social Links</h4>
              <ul class="nav-list social-list">
                <li>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                    <span class="social-dot" aria-hidden="true">f</span>
                    <span>Facebook</span>
                  </a>
                </li>
                <li>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                    <span class="social-dot" aria-hidden="true">𝕏</span>
                    <span>Twitter</span>
                  </a>
                </li>
                <li>
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                    <span class="social-dot" aria-hidden="true">◎</span>
                    <span>Instagram</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- 4. Account -->
            <div class="footer-col">
              <h4>Account</h4>
              <ul class="nav-list">
                <li><a routerLink="/login">Login</a></li>
                <li><a routerLink="/register">Create Account</a></li>
                <li><a routerLink="/my-orders">My Orders</a></li>
              </ul>
            </div>

            <!-- 5. Contact Card -->
            <div class="footer-col">
              <h4>Contact Us</h4>
              <ul class="contact-list">
                <li class="contact-item">
                  <span class="contact-icon" aria-hidden="true">📍</span>
                  <span>{{ settingsService.settings().address }}</span>
                </li>
                <li class="contact-item">
                  <span class="contact-icon" aria-hidden="true">📞</span>
                  <span>{{ settingsService.settings().contactNumber }}</span>
                </li>
                <li class="contact-item">
                  <span class="contact-icon" aria-hidden="true">🕒</span>
                  <span>Daily: 10:00 AM – 11:30 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Frosted Bottom Bar -->
          <div class="footer-bottom">
            <p>© 2026 {{ settingsService.settings().name }}. All rights reserved.</p>
            <span class="demo-chip">Freshly Crafted · Hot Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    :host {
      display: block;
    }

    .footer-wrap {
      padding: 72px 0 28px;
    }

    .liquid-footer {
      position: relative;
      overflow: hidden;
      border-radius: 32px;
      padding: 52px 44px 24px;

      /* Deep smoked liquid glass surface */
      background: linear-gradient(
        145deg,
        rgba(17, 27, 21, 0.86) 0%,
        rgba(15, 23, 20, 0.76) 55%,
        rgba(22, 34, 27, 0.88) 100%
      );
      backdrop-filter: blur(28px) saturate(180%);
      -webkit-backdrop-filter: blur(28px) saturate(180%);

      /* Specular rim + deep elevation */
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow:
        0 24px 60px -16px rgba(9, 15, 12, 0.45),
        0 4px 16px rgba(0, 0, 0, 0.18),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.34),
        inset 0 -1px 2px rgba(255, 255, 255, 0.08);
      color: #e5e7eb;
    }

    /* Diagonal surface sheen */
    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.14) 0%,
        rgba(255, 255, 255, 0.03) 36%,
        transparent 65%
      );
    }

    /* Ambient refractive light pools trapped inside the glass */
    .ambient-glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(64px);
      pointer-events: none;
      opacity: 0.32;
    }

    .glow-primary {
      width: 280px;
      height: 280px;
      top: -90px;
      left: -60px;
      background: var(--primary, #ff5a1f);
    }

    .glow-secondary {
      width: 240px;
      height: 240px;
      bottom: -80px;
      right: 6%;
      background: #10b981;
      opacity: 0.18;
    }

    /* 5-Column Grid */
    .footer-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1.8fr 1fr 1fr 1fr 1.5fr;
      gap: 28px;
      padding-bottom: 40px;
    }

    /* Brand */
    .brand-row {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
      text-decoration: none;
    }

    .logo-badge {
      width: 44px;
      height: 44px;
      display: inline-grid;
      place-items: center;
      border-radius: 15px;
      font-size: 1.45rem;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 84%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow:
        0 8px 20px color-mix(in srgb, var(--primary, #ff5a1f) 35%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.7);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .brand-row:hover .logo-badge {
      transform: scale(1.06) rotate(-3deg);
    }

    .brand-row h3 {
      color: #fff;
      margin: 0;
      font-size: 1.38rem;
      font-weight: 800;
      letter-spacing: -0.4px;
    }

    .brand-desc {
      color: rgba(229, 231, 235, 0.72);
      font-size: 0.88rem;
      line-height: 1.6;
      max-width: 300px;
      margin: 0 0 18px;
    }

    /* Live Frosted Status Pill */
    .hours-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 13px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.9);
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
    }

    .status-dot {
      width: 7px;
      height: 7px;
      flex-shrink: 0;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 8px #34d399;
    }

    /* Columns */
    .footer-col h4 {
      color: #fff;
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0.3px;
      margin: 0 0 16px;
    }

    .nav-list,
    .contact-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .nav-list a {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 10px;
      margin-left: -10px;
      border-radius: 999px;
      color: rgba(229, 231, 235, 0.72);
      font-size: 0.88rem;
      text-decoration: none;
      border: 1px solid transparent;
      transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .nav-list a:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.18);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
      transform: translateX(3px);
    }

    .social-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: inline-grid;
      place-items: center;
      font-size: 0.72rem;
      font-weight: 800;
      color: #fff;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }

    .nav-list a:hover .social-dot {
      background: var(--primary, #ff5a1f);
      border-color: rgba(255, 255, 255, 0.4);
    }

    /* Frosted Contact Rows */
    .contact-item {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.86rem;
      color: rgba(229, 231, 235, 0.78);
    }

    .contact-icon {
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 10px;
      font-size: 0.85rem;
      background: rgba(255, 255, 255, 0.09);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22);
    }

    /* Bottom Bar */
    .footer-bottom {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 -1px 0 rgba(0, 0, 0, 0.22);
      font-size: 0.83rem;
      color: rgba(209, 213, 219, 0.6);
    }

    .footer-bottom p {
      margin: 0;
    }

    .demo-chip {
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      color: rgba(229, 231, 235, 0.75);
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }

    @media (max-width: 1060px) {
      .footer-grid {
        grid-template-columns: repeat(3, 1fr);
      }
      .footer-brand {
        grid-column: 1 / -1;
      }
    }

    @media (max-width: 720px) {
      .liquid-footer {
        padding: 40px 28px 22px;
        border-radius: 26px;
      }
      .footer-grid {
        grid-template-columns: 1fr 1fr;
        gap: 28px;
      }
    }

    @media (max-width: 520px) {
      .footer-wrap {
        padding: 56px 0 20px;
      }
      .liquid-footer {
        padding: 32px 22px 20px;
        border-radius: 24px;
      }
      .footer-grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }
      .footer-bottom {
        flex-direction: column;
        text-align: center;
      }
    }
  `],
})
export class FooterComponent {
  settingsService = inject(SettingsService);
}