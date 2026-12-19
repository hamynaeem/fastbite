import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { Product } from '../models/product.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);

  products = signal<Product[]>([]);

  availableProducts = computed(() => this.products().filter((p) => p.available));
  featuredProducts = computed(() => this.availableProducts().filter((p) => p.featured));
  bestSellers = computed(() => this.availableProducts().filter((p) => p.bestSeller));
  discountedProducts = computed(() =>
    this.availableProducts().filter((p) => p.discountPrice && p.discountPrice < p.price)
  );

  constructor() {
    if (this.storage.isBrowser) {
      this.loadProducts();
    }
  }

  private mapFromApi(p: any): Product {
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discount_price ?? undefined,
      categoryId: p.category_id,
      categoryName: p.category_name,
      image: p.image,
      featured: p.featured,
      bestSeller: p.best_seller,
      available: p.available,
      rating: p.rating,
      prepTime: p.prep_time,
      createdAt: p.created_at,
    };
  }

  loadProducts(): void {
    this.http.get<any[]>(`${API_BASE_URL}/products`).subscribe({
      next: (list) => this.products.set(list.map((p) => this.mapFromApi(p))),
      error: () => {},
    });
  }

  getById(id: string): Product | undefined {
    return this.products().find((p) => p.id === id);
  }

  add(data: Omit<Product, 'id' | 'createdAt'>): void {
    const payload = {
      name: data.name,
      description: data.description,
      price: data.price,
      discount_price: data.discountPrice ?? null,
      category_id: data.categoryId,
      image: data.image,
      featured: data.featured,
      best_seller: data.bestSeller,
      available: data.available,
      rating: data.rating,
      prep_time: data.prepTime,
    };
    this.http.post<any>(`${API_BASE_URL}/products`, payload).subscribe({
      next: (created) => this.products.update((list) => [this.mapFromApi(created), ...list]),
    });
  }

  update(id: string, data: Partial<Omit<Product, 'id' | 'createdAt'>>): void {
    const payload: any = { ...data };
    if ('discountPrice' in data) {
      payload.discount_price = data.discountPrice ?? 0;
      delete payload.discountPrice;
    }
    if ('categoryId' in data) {
      payload.category_id = data.categoryId;
      delete payload.categoryId;
    }
    if ('bestSeller' in data) {
      payload.best_seller = data.bestSeller;
      delete payload.bestSeller;
    }
    if ('prepTime' in data) {
      payload.prep_time = data.prepTime;
      delete payload.prepTime;
    }

    this.http.put<any>(`${API_BASE_URL}/products/${id}`, payload).subscribe({
      next: (updated) =>
        this.products.update((list) =>
          list.map((p) => (p.id === id ? this.mapFromApi(updated) : p))
        ),
    });
  }

  delete(id: string): void {
    this.http.delete(`${API_BASE_URL}/products/${id}`).subscribe({
      next: () => this.products.update((list) => list.filter((p) => p.id !== id)),
    });
  }
}
