import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page-head">
      <h1>Customer Management</h1>
      <p>View registered customers and their order history.</p>
    </div>

    <div class="card table-card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
              <th>Orders</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (c of auth.customers(); track c.id) {
              <tr>
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ c.email }}</td>
                <td>{{ c.phone || '—' }}</td>
                <td>{{ c.createdAt | date: 'mediumDate' }}</td>
                <td>{{ orderService.getByCustomer(c.id).length }}</td>
                <td>
                  <button class="btn btn-outline btn-sm" (click)="selectedCustomer.set(c)">
                    View History
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (selectedCustomer(); as cust) {
      <div class="modal-backdrop" (click)="selectedCustomer.set(null)">
        <div class="card modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3>{{ cust.name }}</h3>
            <button class="close-btn" (click)="selectedCustomer.set(null)">✕</button>
          </div>
          <p class="muted">{{ cust.email }} • {{ cust.phone || 'No phone' }}</p>
          <p class="muted">Address: {{ cust.address || 'Not provided' }}</p>

          <h4>Order History</h4>
          @if (orderService.getByCustomer(cust.id).length === 0) {
            <p class="muted">No orders placed yet.</p>
          } @else {
            <div class="hist-list">
              @for (o of orderService.getByCustomer(cust.id); track o.id) {
                <div class="hist-row">
                  <div>
                    <strong>{{ o.id }}</strong>
                    <small class="muted"> • {{ o.createdAt | date: 'short' }}</small>
                  </div>
                  <div>
                    <span class="badge badge-confirmed">{{ o.status }}</span>
                    <strong class="amt">\${{ o.total.toFixed(2) }}</strong>
                  </div>
                </div>
              }
            </div>
          }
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
    .muted { color: var(--text-muted); font-size: 0.85rem; }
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
    .hist-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
    .hist-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      background: #F9FAFB;
      border-radius: 8px;
    }
    .amt { margin-left: 10px; }
  `],
})
export class AdminCustomersComponent {
  auth = inject(AuthService);
  orderService = inject(OrderService);
  selectedCustomer = signal<User | null>(null);
}
