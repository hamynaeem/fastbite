import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';
import { Order, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page-head">
      <div>
        <h1>Order Management</h1>
        <p>View incoming customer orders and update their live delivery status.</p>
      </div>
    </div>

    <div class="card table-card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            @for (order of orderService.orders(); track order.id) {
              <tr>
                <td><strong>{{ order.id }}</strong></td>
                <td>
                  <div>{{ order.customerName }}</div>
                  <small class="muted">{{ order.phone }}</small>
                </td>
                <td>{{ order.createdAt | date: 'short' }}</td>
                <td><strong>\${{ order.total.toFixed(2) }}</strong></td>
                <td>
                  <select
                    class="status-select"
                    [value]="order.status"
                    (change)="onStatusChange(order.id, $event)"
                  >
                    @for (st of statuses; track st) {
                      <option [value]="st">{{ st }}</option>
                    }
                  </select>
                </td>
                <td>
                  <button class="btn btn-outline btn-sm" (click)="selectedOrder.set(order)">
                    View
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (selectedOrder(); as ord) {
      <div class="modal-backdrop" (click)="selectedOrder.set(null)">
        <div class="card modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3>Order {{ ord.id }}</h3>
            <button class="close-btn" (click)="selectedOrder.set(null)">✕</button>
          </div>
          <p class="muted">Placed {{ ord.createdAt | date: 'medium' }}</p>
          <div class="info-box">
            <div><strong>Customer:</strong> {{ ord.customerName }}</div>
            <div><strong>Phone:</strong> {{ ord.phone }}</div>
            <div><strong>Address:</strong> {{ ord.address }}</div>
            <div><strong>Payment:</strong> {{ ord.paymentMethod }}</div>
          </div>
          <h4>Items</h4>
          <div class="items-list">
            @for (item of ord.items; track item.productId) {
              <div class="item-row">
                <span>{{ item.quantity }}x {{ item.name }}</span>
                <strong>\${{ (item.price * item.quantity).toFixed(2) }}</strong>
              </div>
            }
          </div>
          <div class="total-row">
            <span>Total (incl. \${{ ord.deliveryCharge.toFixed(2) }} delivery)</span>
            <strong>\${{ ord.total.toFixed(2) }}</strong>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-size: 1.75rem; margin-bottom: 4px; }
    .page-head p { color: var(--text-muted); margin: 0; }
    .table-card { padding: 16px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--border-color); }
    th { color: var(--text-muted); font-size: 0.78rem; text-transform: uppercase; }
    .muted { color: var(--text-muted); font-size: 0.82rem; }
    .status-select {
      padding: 6px 10px;
      border-radius: 8px;
      border: 1.5px solid var(--border-color);
      font-weight: 600;
      font-size: 0.85rem;
      background: #fff;
    }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 300;
      padding: 20px;
    }
    .modal-card { width: 100%; max-width: 500px; padding: 24px; }
    .modal-head { display: flex; justify-content: space-between; align-items: center; }
    .modal-head h3 { margin: 0; }
    .close-btn { background: none; border: none; font-size: 1.2rem; cursor: pointer; }
    .info-box {
      background: #F9FAFB;
      padding: 12px;
      border-radius: 8px;
      margin: 14px 0;
      font-size: 0.9rem;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .items-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
    .item-row { display: flex; justify-content: space-between; font-size: 0.9rem; }
    .total-row {
      border-top: 1px solid var(--border-color);
      padding-top: 12px;
      display: flex;
      justify-content: space-between;
      font-size: 1.05rem;
    }
  `],
})
export class AdminOrdersComponent {
  orderService = inject(OrderService);
  private toast = inject(ToastService);

  selectedOrder = signal<Order | null>(null);

  statuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Preparing',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ];

  onStatusChange(orderId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as OrderStatus;
    this.orderService.updateStatus(orderId, status);
    this.toast.show(`Order ${orderId} updated to ${status}`);
  }
}
