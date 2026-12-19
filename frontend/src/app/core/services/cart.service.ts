import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { SettingsService } from './settings.service';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);
  private auth = inject(AuthService);
  private settingsService = inject(SettingsService);

  items = signal<CartItem[]>([]);
  private itemIds = new Map<string, string>(); // productId -> cartItemId

  totalItems = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  subtotal = computed(() =>
    this.items().reduce((sum, item) => {
      const unitPrice = item.product.discountPrice ?? item.product.price;
      return sum + unitPrice * item.quantity;
    }, 0)
  );

  deliveryCharge = computed(() =>
    this.items().length > 0 ? this.settingsService.settings().deliveryCharges : 0
  );

  total = computed(() => this.subtotal() + this.deliveryCharge());

  constructor() {
    if (this.storage.isBrowser && this.auth.isLoggedIn()) {
      this.loadCart();
    }
  }

  private applyApiCart(res: any): void {
    this.itemIds.clear();
    const mapped: CartItem[] = (res.items || []).map((ci: any) => {
      this.itemIds.set(ci.product.id, ci.id);
      return {
        quantity: ci.quantity,
        product: {
          id: ci.product.id,
          name: ci.product.name,
          description: ci.product.description,
          price: ci.product.price,
          discountPrice: ci.product.discount_price ?? undefined,
          categoryId: ci.product.category_id,
          categoryName: ci.product.category_name,
          image: ci.product.image,
          featured: ci.product.featured,
          bestSeller: ci.product.best_seller,
          available: ci.product.available,
          rating: ci.product.rating,
          prepTime: ci.product.prep_time,
          createdAt: ci.product.created_at,
        },
      };
    });
    this.items.set(mapped);
  }

  loadCart(): void {
    if (!this.auth.isLoggedIn()) return;
    this.http.get<any>(`${API_BASE_URL}/cart`).subscribe({
      next: (res) => this.applyApiCart(res),
      error: () => {},
    });
  }

  async syncToBackend(): Promise<void> {
    if (!this.auth.isLoggedIn() || this.items().length === 0) return;
    const serverCart = await firstValueFrom(this.http.get<any>(`${API_BASE_URL}/cart`));
    if ((serverCart.items || []).length === 0) {
      for (const item of this.items()) {
        const res = await firstValueFrom(
          this.http.post<any>(`${API_BASE_URL}/cart/items`, {
            product_id: item.product.id,
            quantity: item.quantity,
          })
        );
        this.applyApiCart(res);
      }
    }
  }

  addToCart(product: Product, quantity = 1): void {
    if (this.auth.isLoggedIn()) {
      this.http
        .post<any>(`${API_BASE_URL}/cart/items`, { product_id: product.id, quantity })
        .subscribe({
          next: (res) => this.applyApiCart(res),
        });
      return;
    }

    const current = this.items();
    const existing = current.find((i) => i.product.id === product.id);
    if (existing) {
      this.items.set(
        current.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        )
      );
    } else {
      this.items.set([...current, { product, quantity }]);
    }
  }

  updateQuantity(productId: string, quantity: number): void {
    const cartItemId = this.itemIds.get(productId);
    if (this.auth.isLoggedIn() && cartItemId) {
      this.http
        .put<any>(`${API_BASE_URL}/cart/items/${cartItemId}`, { quantity })
        .subscribe({
          next: (res) => this.applyApiCart(res),
        });
      return;
    }

    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }
    this.items.set(
      this.items().map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  }

  removeItem(productId: string): void {
    const cartItemId = this.itemIds.get(productId);
    if (this.auth.isLoggedIn() && cartItemId) {
      this.http.delete<any>(`${API_BASE_URL}/cart/items/${cartItemId}`).subscribe({
        next: (res) => this.applyApiCart(res),
      });
      return;
    }
    this.items.set(this.items().filter((i) => i.product.id !== productId));
  }

  clear(): void {
    if (this.auth.isLoggedIn()) {
      this.http.delete(`${API_BASE_URL}/cart`).subscribe({
        next: () => {
          this.items.set([]);
          this.itemIds.clear();
        },
      });
      return;
    }
    this.items.set([]);
  }
}
