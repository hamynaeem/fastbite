import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <!-- Ambient refractive light orbs behind the glass card -->
      <div class="ambient-orb orb-primary" aria-hidden="true"></div>
      <div class="ambient-orb orb-warm" aria-hidden="true"></div>

      <div class="liquid-glass-card auth-card">
        <div class="glass-sheen" aria-hidden="true"></div>

        <div class="auth-header">
          <span class="glass-badge">Customer Sign In</span>
          <h2>Welcome back to FastBite</h2>
          <p>Sign in to track your orders and enjoy faster checkout.</p>
        </div>

        @if (errorMsg()) {
          <div class="glass-alert-error" role="alert">
            <span>⚠️</span>
            <span>{{ errorMsg() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label" for="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              class="glass-input"
              formControlName="email"
              placeholder="alex@example.com"
              autocomplete="email"
            />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <div class="error-text">Please enter a valid email address.</div>
            }
          </div>

          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              class="glass-input"
              formControlName="password"
              placeholder="••••••••"
              autocomplete="current-password"
            />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="error-text">Password is required (min 6 characters).</div>
            }
          </div>

          <button type="submit" class="glass-submit-btn" [disabled]="form.invalid">
            Sign In
          </button>
        </form>

        <div class="glass-demo-box">
          <div class="demo-info">
            <span class="demo-label">Demo Customer</span>
            <code>alex&#64;example.com / password123</code>
          </div>
          <button type="button" class="glass-chip-btn" (click)="fillDemo()">
            Fill Demo
          </button>
        </div>

        <div class="auth-footer">
          <p>Don't have an account? <a routerLink="/register">Create one</a></p>
          <a routerLink="/admin/login" class="admin-pill-link">Go to Admin Login →</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .auth-page {
      position: relative;
      overflow: hidden;
      min-height: calc(100vh - 150px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 44px 20px;
    }

    /* Refractive color pools behind the card so backdrop-filter has rich light to bend */
    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(65px);
      pointer-events: none;
      z-index: 0;
    }

    .orb-primary {
      width: 300px;
      height: 300px;
      top: 10%;
      right: 22%;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 32%, transparent);
    }

    .orb-warm {
      width: 320px;
      height: 320px;
      bottom: 8%;
      left: 20%;
      background: rgba(245, 158, 11, 0.24);
    }

    /* Main Liquid Glass Card */
    .liquid-glass-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 450px;
      padding: 38px 34px;
      border-radius: 30px;
      overflow: hidden;

      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.38) 52%,
        rgba(255, 255, 255, 0.56) 100%
      );
      backdrop-filter: blur(26px) saturate(185%);
      -webkit-backdrop-filter: blur(26px) saturate(185%);

      border: 1px solid rgba(255, 255, 255, 0.8);
      box-shadow:
        0 24px 54px -14px rgba(15, 23, 42, 0.14),
        0 4px 14px rgba(15, 23, 42, 0.05),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96),
        inset 0 -1px 2px rgba(255, 255, 255, 0.42);
    }

    /* Diagonal specular sheen */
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

    .auth-header,
    form,
    .glass-demo-box,
    .auth-footer {
      position: relative;
      z-index: 2;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 26px;
    }

    .glass-badge {
      display: inline-flex;
      align-items: center;
      padding: 5px 14px;
      border-radius: 999px;
      margin-bottom: 12px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 12%, rgba(255, 255, 255, 0.72));
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 4px 12px color-mix(in srgb, var(--primary, #ff5a1f) 14%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, 0.95);
    }

    .auth-header h2 {
      margin: 0 0 8px;
      font-size: 1.62rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--secondary, #0f172a);
    }

    .auth-header p {
      color: var(--text-muted, #475569);
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 0;
    }

    /* Frosted Error Banner */
    .glass-alert-error {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 11px 14px;
      margin-bottom: 18px;
      border-radius: 14px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #991b1b;
      background: rgba(254, 226, 226, 0.72);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(248, 113, 113, 0.45);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-label {
      display: block;
      margin-bottom: 6px;
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--secondary, #1e293b);
    }

    /* Translucent Specular Inputs */
    .glass-input {
      width: 100%;
      height: 48px;
      padding: 0 15px;
      border-radius: 14px;
      outline: none;
      font: inherit;
      font-size: 0.92rem;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.62);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.88);
      box-shadow:
        inset 0 1.5px 3px rgba(15, 23, 42, 0.05),
        0 1px 0 rgba(255, 255, 255, 0.75);
      transition: all 0.22s ease;
    }

    .glass-input::placeholder {
      color: #94a3b8;
    }

    .glass-input:hover {
      background: rgba(255, 255, 255, 0.8);
    }

    .glass-input:focus {
      background: rgba(255, 255, 255, 0.94);
      border-color: color-mix(in srgb, var(--primary, #ff5a1f) 60%, #ffffff);
      box-shadow:
        0 0 0 3.5px color-mix(in srgb, var(--primary, #ff5a1f) 16%, transparent),
        inset 0 1px 2px rgba(255, 255, 255, 0.95);
    }

    .error-text {
      margin-top: 5px;
      font-size: 0.78rem;
      font-weight: 600;
      color: #dc2626;
    }

    /* Liquid Glass Submit Pill */
    .glass-submit-btn {
      width: 100%;
      height: 49px;
      margin-top: 8px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.95rem;
      font-weight: 700;
      color: #fff;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.55);
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      box-shadow:
        0 10px 24px -6px color-mix(in srgb, var(--primary, #ff5a1f) 45%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.75),
        inset 0 -1.5px 2px rgba(0, 0, 0, 0.16);
      transition:
        transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.22s ease,
        filter 0.22s ease,
        opacity 0.22s ease;
    }

    .glass-submit-btn:hover:not(:disabled) {
      transform: translateY(-1.5px);
      filter: brightness(1.05);
      box-shadow:
        0 14px 28px -6px color-mix(in srgb, var(--primary, #ff5a1f) 55%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.9);
    }

    .glass-submit-btn:active:not(:disabled) {
      transform: scale(0.985);
    }

    .glass-submit-btn:disabled {
      opacity: 0.52;
      cursor: not-allowed;
      box-shadow: none;
    }

    /* Recessed Glass Demo Credential Tray */
    .glass-demo-box {
      margin-top: 22px;
      padding: 12px 14px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: rgba(255, 255, 255, 0.44);
      border: 1px solid rgba(255, 255, 255, 0.72);
      box-shadow:
        inset 0 1px 3px rgba(15, 23, 42, 0.05),
        0 1px 0 rgba(255, 255, 255, 0.75);
    }

    .demo-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .demo-label {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: var(--text-muted, #64748b);
    }

    .demo-info code {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--secondary, #0f172a);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .glass-chip-btn {
      flex-shrink: 0;
      padding: 6px 13px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--primary, #ff5a1f);
      cursor: pointer;
      background: rgba(255, 255, 255, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow:
        0 3px 10px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 1);
      transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
    }

    .glass-chip-btn:hover {
      transform: translateY(-1px);
      background: #fff;
      box-shadow: 0 5px 14px rgba(15, 23, 42, 0.1);
    }

    /* Footer Links */
    .auth-footer {
      text-align: center;
      margin-top: 22px;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.6);
      font-size: 0.88rem;
      color: var(--text-muted, #475569);
    }

    .auth-footer p {
      margin: 0 0 12px;
    }

    .auth-footer a {
      color: var(--primary, #ff5a1f);
      font-weight: 700;
      text-decoration: none;
    }

    .auth-footer a:hover {
      text-decoration: underline;
    }

    .admin-pill-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--secondary, #0f172a) !important;
      background: rgba(255, 255, 255, 0.52);
      border: 1px solid rgba(255, 255, 255, 0.78);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
      transition: background 0.2s ease, transform 0.2s ease;
    }

    .admin-pill-link:hover {
      text-decoration: none !important;
      background: rgba(255, 255, 255, 0.85);
      transform: translateY(-1px);
    }

    @media (max-width: 480px) {
      .liquid-glass-card {
        padding: 28px 22px;
        border-radius: 24px;
      }
      .glass-demo-box {
        flex-direction: column;
        align-items: stretch;
        text-align: center;
      }
    }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  errorMsg = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  fillDemo(): void {
    this.form.patchValue({ email: 'alex@example.com', password: 'password123' });
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    const res = await this.auth.loginCustomer(email, password);
    if (res.ok) {
      this.toast.show(res.message);
      this.router.navigate(['/menu']);
    } else {
      this.errorMsg.set(res.message);
    }
  }
}