import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StorageService } from './storage.service';
import { AuthService } from './auth.service';
import { Order, OrderStatus } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient);
  private storage = inject(StorageService);
  private auth = inject(AuthService);

  orders = signal<Order[]>([]);

  totalRevenue = computed(() =>
    this.orders()
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0)
  );

  constructor() {
    if (this.storage.isBrowser && this.auth.isLoggedIn()) {
      if (this.auth.isAdmin()) {
        this.loadAdminOrders();
      } else {
        this.loadMyOrders();
      }
    }
  }

  private mapStatus(apiStatus: string): OrderStatus {
    const map: Record<string, OrderStatus> = {
      PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      PREPARING: 'Preparing',
      OUT_FOR_DELIVERY: 'Out for Delivery',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
    };
    return map[apiStatus] || 'Pending';
  }

  private toApiStatus(status: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      Pending: 'PENDING',
      Confirmed: 'CONFIRMED',
      Preparing: 'PREPARING',
      'Out for Delivery': 'OUT_FOR_DELIVERY',
      Delivered: 'DELIVERED',
      Cancelled: 'CANCELLED',
    };
    return map[status] || 'PENDING';
  }

  private mapOrder(o: any): Order {
    return {
      id: o.id,
      customerId: o.customer_id,
      customerName: o.customer_name,
      phone: o.phone,
      address: o.address,
      items: (o.items || []).map((i: any) => ({
        productId: i.product_id || i.id,
        name: i.product_name,
        price: i.unit_price,
        quantity: i.quantity,
        image: i.image,
      })),
      subtotal: o.subtotal,
      deliveryCharge: o.delivery_charge,
      total: o.total,
      paymentMethod: 'Cash on Delivery',
      status: this.mapStatus(o.status),
      createdAt: o.created_at,
    };
  }

  loadMyOrders(): void {
    this.http.get<any[]>(`${API_BASE_URL}/orders/my-orders`).subscribe({
      next: (list) => this.orders.set(list.map((o) => this.mapOrder(o))),
      error: () => {},
    });
  }

  loadAdminOrders(): void {
    this.http.get<any[]>(`${API_BASE_URL}/admin/orders`).subscribe({
      next: (list) => this.orders.set(list.map((o) => this.mapOrder(o))),
      error: () => {},
    });
  }

  async placeOrder(data: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> {
    const created = await firstValueFrom(
      this.http.post<any>(`${API_BASE_URL}/orders`, {
        customer_name: data.customerName,
        phone: data.phone,
        address: data.address,
      })
    );
    const mapped = this.mapOrder(created);
    this.orders.update((list) => [mapped, ...list]);
    return mapped;
  }

  updateStatus(orderId: string, status: OrderStatus): void {
    this.http
      .patch<any>(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
        status: this.toApiStatus(status),
      })
      .subscribe({
        next: (updated) => {
          const mapped = this.mapOrder(updated);
          this.orders.update((list) => list.map((o) => (o.id === orderId ? mapped : o)));
        },
      });
  }

  getByCustomer(customerId: string): Order[] {
    return this.orders().filter((o) => o.customerId === customerId);
  }
}
