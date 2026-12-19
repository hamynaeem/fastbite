import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);
  private router = inject(Router);

  users = signal<User[]>([]);
  currentUser = signal<User | null>(null);

  isLoggedIn = computed(() => !!this.currentUser());
  isAdmin = computed(() => this.currentUser()?.role?.toUpperCase() === 'ADMIN');
  isCustomer = computed(() => this.currentUser()?.role?.toUpperCase() === 'CUSTOMER');
  customers = computed(() => this.users().filter((u) => u.role?.toUpperCase() === 'CUSTOMER'));

  constructor() {
    if (this.storage.isBrowser) {
      const savedUser = this.storage.getItem<User | null>('fastbite_user', null);
      if (savedUser) {
        this.currentUser.set(savedUser);
      }
      if (this.isAdmin()) {
        this.loadCustomers();
      }
    }
  }

  private mapUser(u: any): User {
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      password: '',
      phone: u.phone ?? undefined,
      address: u.address ?? undefined,
      role: u.role?.toLowerCase() === 'admin' ? 'admin' : 'customer',
      createdAt: u.created_at,
    };
  }

  loadCustomers(): void {
    this.http.get<any[]>(`${API_BASE_URL}/admin/customers`).subscribe({
      next: (list) => this.users.set(list.map((u) => this.mapUser(u))),
      error: () => {},
    });
  }

  async loginCustomer(email: string, password: string): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<any>(`${API_BASE_URL}/auth/login`, { email, password })
      );
      const user = this.mapUser(res.user);
      if (user.role !== 'customer') {
        return { ok: false, message: 'Please use the Admin Login portal.' };
      }
      if (this.storage.isBrowser) {
        localStorage.setItem('fastbite_token', res.access_token);
      }
      this.currentUser.set(user);
      this.storage.setItem('fastbite_user', user);
      return { ok: true, message: `Welcome back, ${user.name}!` };
    } catch (err: any) {
      return { ok: false, message: err?.error?.detail || 'Invalid customer email or password.' };
    }
  }

  async loginAdmin(email: string, password: string): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<any>(`${API_BASE_URL}/auth/login`, { email, password })
      );
      const user = this.mapUser(res.user);
      if (user.role !== 'admin') {
        return { ok: false, message: 'Admin access required.' };
      }
      if (this.storage.isBrowser) {
        localStorage.setItem('fastbite_token', res.access_token);
      }
      this.currentUser.set(user);
      this.storage.setItem('fastbite_user', user);
      this.loadCustomers();
      return { ok: true, message: 'Signed in to FastBite Admin.' };
    } catch (err: any) {
      return { ok: false, message: err?.error?.detail || 'Invalid admin credentials.' };
    }
  }

  async registerCustomer(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }): Promise<{ ok: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<any>(`${API_BASE_URL}/auth/register`, data)
      );
      const user = this.mapUser(res.user);
      if (this.storage.isBrowser) {
        localStorage.setItem('fastbite_token', res.access_token);
      }
      this.currentUser.set(user);
      this.storage.setItem('fastbite_user', user);
      return { ok: true, message: 'Account created successfully!' };
    } catch (err: any) {
      return { ok: false, message: err?.error?.detail || 'Registration failed.' };
    }
  }

  logout(redirectTo = '/'): void {
    this.currentUser.set(null);
    if (this.storage.isBrowser) {
      localStorage.removeItem('fastbite_token');
    }
    this.storage.removeItem('fastbite_user');
    this.router.navigate([redirectTo]);
  }
}
