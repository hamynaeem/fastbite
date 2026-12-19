import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { Category } from '../models/category.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);

  categories = signal<Category[]>([]);

  constructor() {
    if (this.storage.isBrowser) {
      this.loadCategories();
    }
  }

  loadCategories(): void {
    this.http.get<Category[]>(`${API_BASE_URL}/categories`).subscribe({
      next: (list) => this.categories.set(list),
      error: () => {},
    });
  }

  add(data: Omit<Category, 'id'>): void {
    this.http.post<Category>(`${API_BASE_URL}/categories`, data).subscribe({
      next: (created) => this.categories.update((list) => [...list, created]),
    });
  }

  update(id: string, data: Partial<Omit<Category, 'id'>>): void {
    this.http.put<Category>(`${API_BASE_URL}/categories/${id}`, data).subscribe({
      next: (updated) =>
        this.categories.update((list) => list.map((c) => (c.id === id ? updated : c))),
    });
  }

  delete(id: string): void {
    this.http.delete(`${API_BASE_URL}/categories/${id}`).subscribe({
      next: () => this.categories.update((list) => list.filter((c) => c.id !== id)),
    });
  }

  getById(id: string): Category | undefined {
    return this.categories().find((c) => c.id === id);
  }
}
