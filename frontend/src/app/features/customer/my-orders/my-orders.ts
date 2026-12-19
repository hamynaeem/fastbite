import { Component, inject, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import { OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="container page-wrap">
      <div class="head-row">
        <h1>My Orders</h1>
        <a routerLink="/menu" class="btn btn-primary btn-sm">+ Order More</a>
      </div>

      @if (myOrders().length === 0) {
        <div class="card empty">
          <h3>No orders yet</h3>
          <p>Your order history will appear here once you place an order.</p>
          <a routerLink="/menu" class="btn btn-primary">Browse Menu</a>
        </div>
      } @else {
        <div class="orders-list">
          @for (order of myOrders(); track order.id) {
            <div class="card order-card">
              <div class="order-top">
                <div>
                  <strong class="order-id">{{ order.id }}</strong>
                  <span class="order-date">{{ order.createdAt | date: 'medium' }}</span>
                </div>
                <span class="badge" [class]="statusClass(order.status)">{{ order.status }}</span>
              </div>

              <div class="order-items">
                @for (item of order.items; track item.productId) {
                  <div class="item-chip">
                    <img [src]="item.image" [alt]="item.name" />
                    <span>{{ item.quantity }}x {{ item.name }}</span>
                    <strong>\${{ (item.price * item.quantity).toFixed(2) }}</strong>
                  </div>
                }
              </div>

              <div class="order-bottom">
                <div class="addr">📍 {{ order.address }} • {{ order.paymentMethod }}</div>
                <div class="total">Total: <strong>\${{ order.total.toFixed(2) }}</strong></div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 40px 20px; min-height: 70vh; }
    .head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    h1 { font-size: 2rem; margin: 0; }
    .orders-list { display: flex; flex-direction: column; gap: 18px; }
    .order-card { padding: 22px; }
    .order-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
    }
    .order-id { font-size: 1.1rem; margin-right: 12px; }
    .order-date { font-size: 0.85rem; color: var(--text-muted); }
    .order-items { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
    .item-chip {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #F9FAFB;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 0.88rem;
    }
    .item-chip img { width: 36px; height: 36px; border-radius: 6px; object-fit: cover; }
    .order-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 0.9rem;
    }
    .addr { color: var(--text-muted); }
    .total strong { font-size: 1.1rem; color: var(--primary); }
    .empty { padding: 48px; text-align: center; }
    .empty p { color: var(--text-muted); margin-bottom: 20px; }
  `],
})
export class MyOrdersComponent {
  private orderService = inject(OrderService);
  private auth = inject(AuthService);

  myOrders = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return [];
    return this.orderService.getByCustomer(user.id);
  });

  statusClass(status: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      Pending: 'badge-pending',
      Confirmed: 'badge-confirmed',
      Preparing: 'badge-preparing',
      'Out for Delivery': 'badge-out',
      Delivered: 'badge-delivered',
      Cancelled: 'badge-cancelled',
    };
    return map[status];
  }
}
