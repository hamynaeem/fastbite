import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { RestaurantSettings } from '../models/settings.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);

  settings = signal<RestaurantSettings>({
    name: 'FastBite',
    logo: '🍔',
    contactNumber: '+1 (800) 555-BITE',
    address: '450 Culinary Boulevard, Downtown District',
    deliveryCharges: 2.99,
  });

  constructor() {
    if (this.storage.isBrowser) {
      this.loadSettings();
    }
  }

  loadSettings(): void {
    this.http.get<any>(`${API_BASE_URL}/settings`).subscribe({
      next: (s) =>
        this.settings.set({
          name: s.name,
          logo: s.logo,
          contactNumber: s.contact_number,
          address: s.address,
          deliveryCharges: s.delivery_charges,
        }),
      error: () => {},
    });
  }

  update(data: RestaurantSettings): void {
    const payload = {
      name: data.name,
      logo: data.logo,
      contact_number: data.contactNumber,
      address: data.address,
      delivery_charges: data.deliveryCharges,
    };
    this.http.put<any>(`${API_BASE_URL}/admin/settings`, payload).subscribe({
      next: (s) =>
        this.settings.set({
          name: s.name,
          logo: s.logo,
          contactNumber: s.contact_number,
          address: s.address,
          deliveryCharges: s.delivery_charges,
        }),
    });
  }
}
