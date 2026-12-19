import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container page-wrap">
      <h1>Shopping Cart</h1>

      @if (cart.items().length === 0) {
        <div class="card empty-cart">
          <div class="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any delicious food yet.</p>
          <a routerLink="/menu" class="btn btn-primary">Explore Menu</a>
        </div>
      } @else {
        <div class="cart-grid">
          <div class="cart-items">
            @for (item of cart.items(); track item.product.id) {
              <div class="card cart-row">
                <img [src]="item.product.image" [alt]="item.product.name" />
                <div class="item-info">
                  <h3>{{ item.product.name }}</h3>
                  <span class="cat">{{ item.product.categoryName }}</span>
                  <div class="unit-price">
                    \€{{ (item.product.discountPrice ?? item.product.price).toFixed(2) }} each
                  </div>
                </div>

                <div class="qty-controls">
                  <button (click)="cart.updateQuantity(item.product.id, item.quantity - 1)">−</button>
                  <span>{{ item.quantity }}</span>
                  <button (click)="cart.updateQuantity(item.product.id, item.quantity + 1)">+</button>
                </div>

                <div class="line-total">
                  \€{{ ((item.product.discountPrice ?? item.product.price) * item.quantity).toFixed(2) }}
                </div>

                <button class="remove-btn" (click)="cart.removeItem(item.product.id)" title="Remove">
                  ✕
                </button>
              </div>
            }
          </div>

          <div class="card summary-card">
            <h3>Order Summary</h3>
            <div class="sum-row">
              <span>Subtotal</span>
              <span>\€{{ cart.subtotal().toFixed(2) }}</span>
            </div>
            <div class="sum-row">
              <span>Delivery Charges</span>
              <span>\€{{ cart.deliveryCharge().toFixed(2) }}</span>
            </div>
            <div class="sum-row total">
              <span>Total</span>
              <span>\€{{ cart.total().toFixed(2) }}</span>
            </div>

            <a routerLink="/checkout" class="btn btn-primary full-btn">
              Proceed to Checkout →
            </a>
            <a routerLink="/menu" class="btn btn-outline full-btn">
              Continue Shopping
            </a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 40px 20px; min-height: 70vh; }
    h1 { font-size: 2rem; margin-bottom: 24px; }
    .empty-cart { text-align: center; padding: 64px 24px; }
    .empty-icon { font-size: 3.5rem; margin-bottom: 12px; }
    .empty-cart p { color: var(--text-muted); margin-bottom: 24px; }
    .cart-grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr;
      gap: 28px;
      align-items: start;
    }
    .cart-items { display: flex; flex-direction: column; gap: 16px; }
    .cart-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
    }
    .cart-row img {
      width: 84px;
      height: 84px;
      border-radius: 10px;
      object-fit: cover;
    }
    .item-info { flex: 1; }
    .item-info h3 { font-size: 1.05rem; margin: 0 0 4px; }
    .cat { font-size: 0.78rem; color: var(--primary); font-weight: 600; }
    .unit-price { font-size: 0.85rem; color: var(--text-muted); margin-top: 4px; }
    .qty-controls {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-color);
      border-radius: 8px;
    }
    .qty-controls button {
      width: 32px;
      height: 32px;
      border: none;
      background: #F9FAFB;
      font-weight: 700;
      cursor: pointer;
    }
    .qty-controls span { width: 32px; text-align: center; font-weight: 600; font-size: 0.9rem; }
    .line-total { font-weight: 700; font-size: 1.05rem; min-width: 72px; text-align: right; }
    .remove-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 1.1rem;
      cursor: pointer;
      padding: 4px 8px;
    }
    .remove-btn:hover { color: var(--danger); }
    .summary-card { padding: 24px; position: sticky; top: 90px; }
    .summary-card h3 { margin-bottom: 20px; font-size: 1.25rem; }
    .sum-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      color: var(--text-muted);
    }
    .sum-row.total {
      border-top: 1px solid var(--border-color);
      padding-top: 14px;
      margin-top: 14px;
      font-weight: 800;
      font-size: 1.2rem;
      color: var(--secondary);
    }
    .full-btn { width: 100%; margin-top: 12px; padding: 12px; }
    @media (max-width: 860px) {
      .cart-grid { grid-template-columns: 1fr; }
      .cart-row { flex-wrap: wrap; }
    }
  `],
})
export class CartComponent {
  cart = inject(CartService);
}
