import { Component, inject, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="dash-wrap">
      <div class="page-head">
        <h1>Dashboard Overview</h1>
        <p>Real-time snapshot of FastBite store performance</p>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Total Revenue</span>
          <strong class="kpi-val">\${{ orderService.totalRevenue().toFixed(2) }}</strong>
          <span class="kpi-sub">Excluding cancelled orders</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Total Orders</span>
          <strong class="kpi-val">{{ orderService.orders().length }}</strong>
          <span class="kpi-sub">{{ pendingCount() }} pending</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Total Products</span>
          <strong class="kpi-val">{{ productService.products().length }}</strong>
          <span class="kpi-sub">{{ productService.availableProducts().length }} active</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Total Customers</span>
          <strong class="kpi-val">{{ auth.customers().length }}</strong>
          <span class="kpi-sub">Registered accounts</span>
        </div>
      </div>

      <!-- Charts & Best Sellers -->
      <div class="mid-grid">
        <div class="card panel">
          <div class="panel-head">
            <h3>Weekly Sales Overview</h3>
            <span class="badge badge-confirmed">Last 7 Days</span>
          </div>
          <div class="bar-chart">
            @for (bar of weeklySales; track bar.day) {
              <div class="bar-col">
                <span class="bar-val">\${{ bar.amount }}</span>
                <div class="bar-track">
                  <div class="bar-fill" [style.height.%]="(bar.amount / 600) * 100"></div>
                </div>
                <span class="bar-day">{{ bar.day }}</span>
              </div>
            }
          </div>
        </div>

        <div class="card panel">
          <div class="panel-head">
            <h3>Best-Selling Products</h3>
            <a routerLink="/admin/products" class="link">Manage →</a>
          </div>
          <div class="best-list">
            @for (prod of productService.bestSellers().slice(0, 5); track prod.id) {
              <div class="best-row">
                <img [src]="prod.image" [alt]="prod.name" />
                <div class="best-info">
                  <strong>{{ prod.name }}</strong>
                  <span>{{ prod.categoryName }}</span>
                </div>
                <span class="best-price">\${{ (prod.discountPrice ?? prod.price).toFixed(2) }}</span>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="card panel">
        <div class="panel-head">
          <h3>Recent Orders</h3>
          <a routerLink="/admin/orders" class="link">View All →</a>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (order of orderService.orders().slice(0, 5); track order.id) {
                <tr>
                  <td><strong>{{ order.id }}</strong></td>
                  <td>{{ order.customerName }}</td>
                  <td>{{ order.createdAt | date: 'short' }}</td>
                  <td><strong>\${{ order.total.toFixed(2) }}</strong></td>
                  <td><span class="badge badge-pending">{{ order.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 24px; }
    .page-head h1 { font-size: 1.75rem; margin-bottom: 4px; }
    .page-head p { color: var(--text-muted); margin: 0; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }
    .kpi-card { padding: 20px; display: flex; flex-direction: column; gap: 6px; }
    .kpi-label { font-size: 0.85rem; color: var(--text-muted); font-weight: 600; }
    .kpi-val { font-size: 1.8rem; font-weight: 800; color: var(--secondary); }
    .kpi-sub { font-size: 0.78rem; color: var(--primary); font-weight: 600; }
    .mid-grid {
      display: grid;
      grid-template-columns: 1.3fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }
    .panel { padding: 22px; }
    .panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .panel-head h3 { margin: 0; font-size: 1.1rem; }
    .link { color: var(--primary); font-weight: 600; font-size: 0.88rem; }
    .bar-chart {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      height: 210px;
      gap: 12px;
      padding-top: 20px;
    }
    .bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; }
    .bar-val { font-size: 0.72rem; color: var(--text-muted); margin-bottom: 6px; font-weight: 600; }
    .bar-track {
      flex: 1;
      width: 100%;
      max-width: 36px;
      background: #F3F4F6;
      border-radius: 8px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
    }
    .bar-fill {
      width: 100%;
      background: linear-gradient(180deg, #FF6B00 0%, #FF9E53 100%);
      border-radius: 8px;
      transition: height 0.4s ease;
    }
    .bar-day { font-size: 0.78rem; font-weight: 600; margin-top: 8px; color: var(--secondary); }
    .best-list { display: flex; flex-direction: column; gap: 12px; }
    .best-row { display: flex; align-items: center; gap: 12px; }
    .best-row img { width: 44px; height: 44px; border-radius: 8px; object-fit: cover; }
    .best-info { flex: 1; }
    .best-info strong { display: block; font-size: 0.9rem; }
    .best-info span { font-size: 0.78rem; color: var(--text-muted); }
    .best-price { font-weight: 700; color: var(--primary); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--border-color); }
    th { color: var(--text-muted); font-weight: 600; font-size: 0.8rem; text-transform: uppercase; }
    @media (max-width: 900px) {
      .mid-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class AdminDashboardComponent {
  productService = inject(ProductService);
  orderService = inject(OrderService);
  auth = inject(AuthService);

  pendingCount = computed(
    () => this.orderService.orders().filter((o) => o.status === 'Pending').length
  );

  weeklySales = [
    { day: 'Mon', amount: 240 },
    { day: 'Tue', amount: 310 },
    { day: 'Wed', amount: 280 },
    { day: 'Thu', amount: 420 },
    { day: 'Fri', amount: 540 },
    { day: 'Sat', amount: 580 },
    { day: 'Sun', amount: 490 },
  ];
}
