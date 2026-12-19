import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="liquid-glass-card product-card">
      <div class="glass-sheen" aria-hidden="true"></div>

      <a [routerLink]="['/product', product.id]" class="img-wrap">
        <img [src]="product.image" [alt]="product.name" loading="lazy" />
        <div class="img-vignette" aria-hidden="true"></div>

        @if (product.discountPrice && product.discountPrice < product.price) {
          <span class="glass-pill badge-deal">SALE</span>
        }
        @if (product.bestSeller) {
          <span class="glass-pill badge-best">🔥 Best Seller</span>
        }
      </a>

      <div class="card-body">
        <div class="meta-row">
          <span class="cat-tag">{{ product.categoryName }}</span>
          <span class="rating-pill">★ {{ product.rating }}</span>
        </div>

        <a [routerLink]="['/product', product.id]" class="title">{{ product.name }}</a>
        <p class="desc">{{ product.description }}</p>

        <div class="card-footer">
          <div class="price-box">
            @if (product.discountPrice && product.discountPrice < product.price) {
              <span class="price-now">\€{{ product.discountPrice.toFixed(2) }}</span>
              <span class="price-old">\€{{ product.price.toFixed(2) }}</span>
            } @else {
              <span class="price-now">\€{{ product.price.toFixed(2) }}</span>
            }
          </div>

          <button class="glass-btn-add" (click)="addToCart()">
            <span>+ Add</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      
      display: block;
      height: 100%;
    }

    .liquid-glass-card {
      position: relative;
      display: flex;
      flex-direction: column;
      height: 100%;
      border-radius: 24px;
      overflow: hidden;

      /* Translucent liquid surface */
      background: linear-gradient(
        145deg,
        rgba(100, 36, 36, 0.58) 0%,
        rgba(255, 255, 255, 0.28) 50%,
        rgba(42, 30, 30, 0.42) 100%
      );
      backdrop-filter: blur(22px) saturate(180%);
      -webkit-backdrop-filter: blur(22px) saturate(180%);

      /* Specular glass rim + depth shadow */
      border: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        0 10px 30px -8px rgba(15, 23, 42, 0.12),
        0 2px 6px rgba(15, 23, 42, 0.04),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.9),
        inset 0 -1px 2px rgba(255, 255, 255, 0.35);

      transition:
        transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.35s ease;
    }

    .liquid-glass-card:hover {
      transform: translateY(-5px);
      border-color: rgba(255, 255, 255, 0.9);
      box-shadow:
        0 20px 40px -12px rgba(15, 23, 42, 0.18),
        0 4px 12px rgba(15, 23, 42, 0.06),
        inset 0 2px 2px rgba(255, 255, 255, 0.95),
        inset 0 -1px 3px rgba(255, 255, 255, 0.45);
    }

    /* Diagonal liquid light reflection */
    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 2;
      background: linear-gradient(
        125deg,
        rgba(255, 255, 255, 0.45) 0%,
        rgba(255, 255, 255, 0.08) 38%,
        transparent 60%
      );
      opacity: 0.85;
      transition: opacity 0.35s ease;
    }

    .liquid-glass-card:hover .glass-sheen {
      opacity: 1;
    }

    /* Inset media frame so glass border wraps the image cleanly */
    .img-wrap {
      position: relative;
      height: 195px;
      margin: 10px 10px 0;
      border-radius: 16px;
      overflow: hidden;
      background: rgba(26, 77, 180, 0.45);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4);
      z-index: 1;
    }

    .img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .liquid-glass-card:hover .img-wrap img {
      transform: scale(1.06);
    }

    .img-vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        to bottom,
        rgba(0, 0, 0, 0.12) 0%,
        transparent 40%,
        rgba(0, 0, 0, 0.08) 100%
      );
    }

    /* Floating frosted glass pills */
    .glass-pill {
      position: absolute;
      top: 10px;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.4px;
      backdrop-filter: blur(14px) saturate(180%);
      -webkit-backdrop-filter: blur(14px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.55);
      box-shadow:
        0 4px 12px rgba(0, 0, 0, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.7);
      z-index: 3;
    }

    .badge-deal {
      left: 10px;
      background: color-mix(in srgb, var(--primary, #ef4444) 78%, transparent);
      color: #fff;
      font-weight: 800;
    }

    .badge-best {
      right: 10px;
      background: rgba(17, 24, 39, 0.62);
      color: #fff;
    }

    .card-body {
      position: relative;
      z-index: 3;
      padding: 14px 16px 16px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .cat-tag {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--primary, #2563eb);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .rating-pill {
      font-size: 0.78rem;
      font-weight: 700;
      color: #d97706;
      background: rgba(255, 255, 255, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.75);
      padding: 2px 8px;
      border-radius: 999px;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
    }

    .title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--secondary, #0f172a);
      text-decoration: none;
      margin-bottom: 6px;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: color 0.2s ease;
    }

    .title:hover {
      color: var(--primary, #2563eb);
    }

    .desc {
      font-size: 0.84rem;
      line-height: 1.45;
      color: var(--text-muted, #475569);
      margin: 0 0 14px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.55);
      box-shadow: 0 -1px 0 rgba(15, 23, 42, 0.04);
    }

    .price-box {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .price-now {
      font-weight: 800;
      font-size: 1.15rem;
      color: var(--secondary, #0f172a);
      letter-spacing: -0.02em;
    }

    .price-old {
      font-size: 0.82rem;
      color: var(--text-muted, #64748b);
      text-decoration: line-through;
    }

    /* Liquid tactile pill button */
    .glass-btn-add {
      position: relative;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.65);
      border-radius: 999px;
      padding: 7px 15px;
      font-size: 0.82rem;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #2563eb) 88%, #ffffff) 0%,
        var(--primary, #2563eb) 100%
      );
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow:
        0 4px 14px color-mix(in srgb, var(--primary, #2563eb) 35%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.65),
        inset 0 -1px 2px rgba(0, 0, 0, 0.15);
      transition:
        transform 0.2s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.2s ease,
        filter 0.2s ease;
    }

    .glass-btn-add:hover {
      transform: scale(1.04);
      filter: brightness(1.06);
      box-shadow:
        0 6px 18px color-mix(in srgb, var(--primary, #2563eb) 45%, transparent),
        inset 0 1.5px 1px rgba(174, 63, 63, 0.85);
    }

    .glass-btn-add:active {
      transform: scale(0.97);
    }
  `],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private cart = inject(CartService);
  private toast = inject(ToastService);

  addToCart(): void {
    this.cart.addToCart(this.product, 1);
    this.toast.show(`${this.product.name} added to cart!`);
  }
}