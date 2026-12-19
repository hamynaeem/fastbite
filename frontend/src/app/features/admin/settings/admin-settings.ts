import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsService } from '../../../core/services/settings.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-head">
      <h1>Restaurant Settings</h1>
      <p>Update your store branding, contact information, and delivery charges.</p>
    </div>

    <div class="card settings-card">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-group">
          <label class="form-label">Restaurant Name</label>
          <input type="text" class="form-control" formControlName="name" />
        </div>

        <div class="form-group">
          <label class="form-label">Restaurant Logo (Emoji)</label>
          <input type="text" class="form-control" formControlName="logo" />
        </div>

        <div class="form-group">
          <label class="form-label">Contact Number</label>
          <input type="text" class="form-control" formControlName="contactNumber" />
        </div>

        <div class="form-group">
          <label class="form-label">Address</label>
          <input type="text" class="form-control" formControlName="address" />
        </div>

        <div class="form-group">
          <label class="form-label">Delivery Charges (\$)</label>
          <input type="number" step="0.01" class="form-control" formControlName="deliveryCharges" />
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="form.invalid">
          Save Settings
        </button>
      </form>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-size: 1.75rem; margin-bottom: 4px; }
    .page-head p { color: var(--text-muted); margin: 0; }
    .settings-card { max-width: 560px; padding: 28px; }
  `],
})
export class AdminSettingsComponent implements OnInit {
  private settingsService = inject(SettingsService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    logo: ['🍔', Validators.required],
    contactNumber: ['', Validators.required],
    address: ['', Validators.required],
    deliveryCharges: [2.99, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.form.patchValue(this.settingsService.settings());
  }

  save(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    this.settingsService.update({
      ...val,
      deliveryCharges: Number(val.deliveryCharges),
    });
    this.toast.show('Restaurant settings saved!');
  }
}
