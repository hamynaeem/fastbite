import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="auth-header">
          <span class="admin-badge">Admin Portal</span>
          <h2>FastBite Management</h2>
          <p>Sign in to manage products, categories, orders, and settings.</p>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Admin Email</label>
            <input type="email" class="form-control" formControlName="email" placeholder="admin@fastbite.com" />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" formControlName="password" placeholder="••••••••" />
          </div>

          <button type="submit" class="btn btn-dark full-btn" [disabled]="form.invalid">
            Sign In to Admin Panel
          </button>
        </form>

        <div class="demo-box">
          <div>
            <strong>Demo Admin:</strong><br />
            admin@fastbite.com / admin123
          </div>
          <button type="button" class="btn-link" (click)="fillDemo()">Fill Demo</button>
        </div>

        <div class="auth-footer">
          <a routerLink="/">← Back to Storefront</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      background: var(--secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }
    .auth-card { width: 100%; max-width: 440px; padding: 36px; }
    .auth-header { text-align: center; margin-bottom: 24px; }
    .admin-badge {
      display: inline-block;
      background: var(--secondary);
      color: #fff;
      font-weight: 700;
      font-size: 0.75rem;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .auth-header h2 { margin-bottom: 6px; font-size: 1.5rem; }
    .auth-header p { color: var(--text-muted); font-size: 0.9rem; margin: 0; }
    .alert-error {
      background: #FEE2E2;
      color: #991B1B;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.875rem;
      margin-bottom: 16px;
    }
    .full-btn { width: 100%; padding: 12px; margin-top: 8px; }
    .demo-box {
      margin-top: 20px;
      padding: 12px;
      background: #F3F4F6;
      border-radius: 8px;
      font-size: 0.82rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-link { background: none; border: none; color: var(--primary); font-weight: 700; cursor: pointer; }
    .auth-footer { text-align: center; margin-top: 20px; font-size: 0.9rem; }
    .auth-footer a { color: var(--text-muted); font-weight: 600; }
    .auth-footer a:hover { color: var(--primary); }
  `],
})
export class AdminLoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  errorMsg = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  fillDemo(): void {
    this.form.patchValue({ email: 'admin@fastbite.com', password: 'admin123' });
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    const res = await this.auth.loginAdmin(email, password);
    if (res.ok) {
      this.toast.show(res.message);
      this.router.navigate(['/admin/dashboard']);
    } else {
      this.errorMsg.set(res.message);
    }
  }
}
