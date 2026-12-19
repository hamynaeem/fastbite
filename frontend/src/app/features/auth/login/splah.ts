import { Component, EventEmitter, OnDestroy, OnInit, Output, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SettingsService } from '../../../core/services/settings.service';

@Component({
  selector: 'app-splash',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="splash-overlay" [class.exiting]="exiting()" role="dialog" aria-label="Loading FastBite">
        <!-- Ambient Refractive Glow Orbs -->
        <div class="ambient-orb orb-primary" aria-hidden="true"></div>
        <div class="ambient-orb orb-amber" aria-hidden="true"></div>
        <div class="ambient-orb orb-emerald" aria-hidden="true"></div>

        <!-- Subtle Grid Texture -->
        <div class="glass-grid-bg" aria-hidden="true"></div>

        <!-- Main Liquid Glass Centerpiece Card -->
        <div class="liquid-splash-card">
          <div class="glass-sheen" aria-hidden="true"></div>

          <!-- Top Live Status Pill -->
          <div class="top-pill">
            <span class="pulse-dot" aria-hidden="true"></span>
            <span>FLAME-GRILLED · FRESH TO ORDER</span>
          </div>

          <!-- Hero Food Visual with Floating Glass Chips -->
          <div class="food-stage">
            <div class="food-halo" aria-hidden="true"></div>

            <div class="food-image-ring">
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=85"
                alt="Signature Smash Burger"
                class="hero-food-img"
              />
            </div>

            <!-- Floating Specular Glass Badges -->
            <div class="float-chip chip-left">
              <span class="chip-emoji" aria-hidden="true">🔥</span>
              <div>
                <strong>25 Min</strong>
                <small>Hot Delivery</small>
              </div>
            </div>

            <div class="float-chip chip-right">
              <span class="chip-emoji" aria-hidden="true">⭐</span>
              <div>
                <strong>4.9 Rating</strong>
                <small>12k+ Foodies</small>
              </div>
            </div>
          </div>

          <!-- Brand Logo Mark & Name -->
          <div class="brand-lockup">
            <div class="liquid-logo-box">
              <span class="logo-emoji">{{ settingsService.settings().logo }}</span>
            </div>
            <h1 class="brand-title">{{ settingsService.settings().name }}</h1>
            <p class="brand-tagline">Handcrafted Burgers, Stone-Baked Pizzas &amp; Crispy Sides</p>
          </div>

          <!-- Liquid Glass Progress Bar -->
          <div class="loader-wrap">
            <div class="loader-meta">
              <span class="status-text">{{ statusMessage() }}</span>
              <span class="percent-text">{{ progress() }}%</span>
            </div>
            <div class="glass-progress-track">
              <div class="glass-progress-fill" [style.width.%]="progress()">
                <span class="progress-glint" aria-hidden="true"></span>
              </div>
            </div>
          </div>

          <!-- Enter Kitchen Button -->
          <button type="button" class="skip-pill" (click)="dismiss()">
            <span>Enter Kitchen</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }

    .splash-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: grid;
      place-items: center;
      padding: 20px;
      overflow: hidden;
      background: radial-gradient(
        circle at 50% 35%,
        #1e2923 0%,
        #111915 55%,
        #090e0c 100%
      );
      animation: overlayFadeIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .splash-overlay.exiting {
      animation: overlayFadeOut 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      pointer-events: none;
    }

    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(85px);
      pointer-events: none;
      animation: orbDrift 7s ease-in-out infinite alternate;
    }

    .orb-primary {
      width: 420px;
      height: 420px;
      top: -80px;
      left: 12%;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 38%, transparent);
    }

    .orb-amber {
      width: 340px;
      height: 340px;
      bottom: -60px;
      right: 14%;
      background: rgba(245, 158, 11, 0.25);
      animation-delay: -2.5s;
    }

    .orb-emerald {
      width: 300px;
      height: 300px;
      top: 45%;
      right: -60px;
      background: rgba(16, 185, 129, 0.18);
      animation-delay: -4s;
    }

    .glass-grid-bg {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
      background-size: 44px 44px;
      mask-image: radial-gradient(circle at center, black 35%, transparent 80%);
    }

    .liquid-splash-card {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 460px;
      padding: 34px 30px 28px;
      border-radius: 36px;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.14) 0%,
        rgba(255, 255, 255, 0.05) 55%,
        rgba(255, 255, 255, 0.1) 100%
      );
      backdrop-filter: blur(32px) saturate(190%);
      -webkit-backdrop-filter: blur(32px) saturate(190%);
      border: 1px solid rgba(255, 255, 255, 0.24);
      box-shadow:
        0 32px 72px -16px rgba(0, 0, 0, 0.65),
        0 8px 24px rgba(0, 0, 0, 0.3),
        inset 0 1.5px 1.5px rgba(255, 255, 255, 0.45),
        inset 0 -1.5px 2px rgba(255, 255, 255, 0.1);
      animation: cardPopIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.22) 0%,
        rgba(255, 255, 255, 0.03) 38%,
        transparent 62%
      );
    }

    .top-pill {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 999px;
      margin-bottom: 22px;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #fde68a;
      background: rgba(255, 255, 255, 0.09);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
      animation: staggerUp 0.6s 0.1s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--primary, #ff5a1f);
      box-shadow: 0 0 10px var(--primary, #ff5a1f);
      animation: pulseGlow 1.5s infinite;
    }

    .food-stage {
      position: relative;
      z-index: 2;
      width: 220px;
      height: 220px;
      display: grid;
      place-items: center;
      margin-bottom: 22px;
      animation: staggerUp 0.7s 0.16s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .food-halo {
      position: absolute;
      inset: 14px;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--primary, #ff5a1f) 55%, transparent) 0%,
        transparent 70%
      );
      filter: blur(18px);
      animation: haloPulse 3s ease-in-out infinite alternate;
    }

    .food-image-ring {
      position: relative;
      width: 176px;
      height: 176px;
      padding: 7px;
      border-radius: 50%;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.45),
        rgba(255, 255, 255, 0.1)
      );
      border: 1.5px solid rgba(255, 255, 255, 0.5);
      box-shadow:
        0 20px 40px rgba(0, 0, 0, 0.45),
        inset 0 2px 2px rgba(255, 255, 255, 0.7);
      animation: plateFloat 4s ease-in-out infinite;
    }

    .hero-food-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    .float-chip {
      position: absolute;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 16px;
      text-align: left;
      background: rgba(17, 25, 21, 0.72);
      backdrop-filter: blur(16px) saturate(180%);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.28);
      box-shadow:
        0 12px 24px rgba(0, 0, 0, 0.35),
        inset 0 1px 0 rgba(255, 255, 255, 0.4);
    }

    .chip-left {
      bottom: 14px;
      left: -34px;
      animation: chipBobA 3.6s ease-in-out infinite;
    }

    .chip-right {
      top: 18px;
      right: -36px;
      animation: chipBobB 4.1s ease-in-out infinite;
    }

    .chip-emoji {
      font-size: 1.15rem;
    }

    .float-chip strong {
      display: block;
      font-size: 0.78rem;
      font-weight: 800;
      color: #fff;
      line-height: 1.15;
    }

    .float-chip small {
      display: block;
      font-size: 0.66rem;
      color: rgba(226, 232, 240, 0.78);
    }

    .brand-lockup {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 24px;
      animation: staggerUp 0.7s 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .liquid-logo-box {
      width: 54px;
      height: 54px;
      border-radius: 18px;
      display: grid;
      place-items: center;
      font-size: 1.7rem;
      margin-bottom: 12px;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 84%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      border: 1.5px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        0 12px 26px color-mix(in srgb, var(--primary, #ff5a1f) 45%, transparent),
        inset 0 2px 1.5px rgba(255, 255, 255, 0.85);
    }

    .brand-title {
      margin: 0 0 6px;
      font-family: 'Manrope', sans-serif;
      font-size: 2.15rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      background: linear-gradient(180deg, #ffffff 25%, #cbd5e1 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .brand-tagline {
      margin: 0;
      font-size: 0.86rem;
      color: rgba(226, 232, 240, 0.76);
      max-width: 310px;
      line-height: 1.45;
    }

    .loader-wrap {
      position: relative;
      z-index: 2;
      width: 100%;
      margin-bottom: 18px;
      animation: staggerUp 0.7s 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .loader-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 0.76rem;
      font-weight: 700;
    }

    .status-text {
      color: rgba(226, 232, 240, 0.82);
    }

    .percent-text {
      color: #fdba74;
      font-variant-numeric: tabular-nums;
    }

    .glass-progress-track {
      width: 100%;
      height: 10px;
      padding: 2px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }

    .glass-progress-fill {
      position: relative;
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(
        90deg,
        var(--primary, #ff5a1f) 0%,
        #fb923c 60%,
        #fde68a 100%
      );
      box-shadow: 0 0 14px color-mix(in srgb, var(--primary, #ff5a1f) 65%, transparent);
      transition: width 0.18s ease-out;
      overflow: hidden;
    }

    .progress-glint {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.65) 50%,
        transparent 100%
      );
      animation: shimmerSlide 1.4s infinite;
    }

    .skip-pill {
      position: relative;
      z-index: 2;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 18px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      color: rgba(255, 255, 255, 0.88);
      background: rgba(255, 255, 255, 0.09);
      border: 1px solid rgba(255, 255, 255, 0.22);
      cursor: pointer;
      transition: all 0.22s ease;
    }

    .skip-pill:hover {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
      transform: translateY(-1.5px);
    }

    @keyframes overlayFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes overlayFadeOut {
      from {
        opacity: 1;
        transform: scale(1);
        filter: blur(0);
      }
      to {
        opacity: 0;
        transform: scale(1.04);
        filter: blur(10px);
      }
    }

    @keyframes cardPopIn {
      from {
        opacity: 0;
        transform: translateY(22px) scale(0.94);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes staggerUp {
      from {
        opacity: 0;
        transform: translateY(14px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes plateFloat {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-7px) rotate(1.5deg); }
    }

    @keyframes chipBobA {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }

    @keyframes chipBobB {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(6px); }
    }

    @keyframes haloPulse {
      from { transform: scale(0.95); opacity: 0.75; }
      to { transform: scale(1.08); opacity: 1; }
    }

    @keyframes pulseGlow {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.35); opacity: 0.65; }
    }

    @keyframes shimmerSlide {
      from { transform: translateX(-100%); }
      to { transform: translateX(100%); }
    }

    @keyframes orbDrift {
      from { transform: translate(0, 0) scale(1); }
      to { transform: translate(24px, -18px) scale(1.08); }
    }

    @media (max-width: 480px) {
      .liquid-splash-card {
        padding: 28px 20px 24px;
        border-radius: 28px;
      }
      .chip-left { left: -12px; }
      .chip-right { right: -12px; }
      .brand-title { font-size: 1.85rem; }
    }
  `],
})
export class SplashComponent implements OnInit, OnDestroy {
  settingsService = inject(SettingsService);
  private router = inject(Router);

  @Output() finished = new EventEmitter<void>();

  visible = signal(true);
  exiting = signal(false);
  progress = signal(0);
  statusMessage = signal('Firing up the grill...');

  private progressTimer: ReturnType<typeof setInterval> | null = null;
  private exitTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.progressTimer = setInterval(() => {
      this.progress.update((p) => {
        const next = Math.min(100, p + 4);

        if (next >= 30 && next < 65) {
          this.statusMessage.set('Preparing fresh ingredients...');
        } else if (next >= 65 && next < 95) {
          this.statusMessage.set('Loading hot deals & menu...');
        } else if (next >= 95) {
          this.statusMessage.set('Ready to serve!');
        }

        if (next >= 100) {
          this.clearTimers();
          this.exitTimer = setTimeout(() => this.dismiss(), 320);
        }

        return next;
      });
    }, 85);
  }

  dismiss(): void {
    if (this.exiting()) return;
    this.clearTimers();
    this.exiting.set(true);
    setTimeout(() => {
      this.visible.set(false);
      this.finished.emit();
      this.router.navigate(['/Home']);
    }, 520);
  }

  private clearTimers(): void {
    if (this.progressTimer) {
      clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    if (this.exitTimer) {
      clearTimeout(this.exitTimer);
      this.exitTimer = null;
    }
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }
}