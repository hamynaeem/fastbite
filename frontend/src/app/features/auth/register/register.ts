import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="card auth-card">
        <div class="auth-header">
          <span class="auth-badge">Join FastBite</span>
          <h2>Create Customer Account</h2>
          <p>Order your favorite meals in seconds.</p>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">{{ errorMsg() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-control" formControlName="name" placeholder="John Doe" />
            @if (form.controls.name.touched && form.controls.name.invalid) {
              <div class="error-text">Full name is required.</div>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" formControlName="email" placeholder="john@example.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <div class="error-text">Valid email is required.</div>
            }
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="tel" class="form-control" formControlName="phone" placeholder="+1 (555) 123-4567" />
          </div>

          <div class="form-group">
            <label class="form-label">Delivery Address</label>
            <input type="text" class="form-control" formControlName="address" placeholder="123 Main St, Apt 4" />
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" formControlName="password" placeholder="Min 6 characters" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="error-text">Password must be at least 6 characters.</div>
            }
          </div>

          <button type="submit" class="btn btn-primary full-btn" [disabled]="form.invalid">
            Create Account
          </button>
        </form>

        <div class="auth-footer">
          Already have an account? <a routerLink="/login">Sign in</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 160px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }
    .auth-card { width: 100%; max-width: 460px; padding: 36px; }
    .auth-header { text-align: center; margin-bottom: 24px; }
    .auth-badge {
      display: inline-block;
      background: var(--primary-light);
      color: var(--primary);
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
    .auth-footer { text-align: center; margin-top: 20px; font-size: 0.9rem; color: var(--text-muted); }
    .auth-footer a { color: var(--primary); font-weight: 600; }
  `],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  errorMsg = signal('');

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    address: [''],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    const res = await this.auth.registerCustomer(this.form.getRawValue());
    if (res.ok) {
      this.toast.show(res.message);
      this.router.navigate(['/menu']);
    } else {
      this.errorMsg.set(res.message);
    }
  }
}
