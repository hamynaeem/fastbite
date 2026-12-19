import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container page-wrap">
      <a routerLink="/menu" class="back-link">← Back to Menu</a>

      @if (product(); as item) {
        <div class="details-grid card">
          <div class="img-col">
            <img [src]="item.image" [alt]="item.name" />
          </div>

          <div class="info-col">
            <span class="cat-badge">{{ item.categoryName }}</span>
            <h1>{{ item.name }}</h1>

            <div class="meta">
              <span class="rating">★ {{ item.rating }}</span>
              <span>•</span>
              <span>🕒 {{ item.prepTime }}</span>
              <span>•</span>
              <span class="avail">{{ item.available ? 'In Stock' : 'Unavailable' }}</span>
            </div>

            <p class="desc">{{ item.description }}</p>

            <div class="price-row">
              @if (item.discountPrice && item.discountPrice < item.price) {
                <span class="price-now">\${{ item.discountPrice.toFixed(2) }}</span>
                <span class="price-old">\${{ item.price.toFixed(2) }}</span>
              } @else {
                <span class="price-now">\${{ item.price.toFixed(2) }}</span>
              }
            </div>

            <div class="actions-row">
              <div class="qty-box">
                <button (click)="dec()">−</button>
                <span>{{ quantity() }}</span>
                <button (click)="inc()">+</button>
              </div>

              <button class="btn btn-primary btn-lg" [disabled]="!item.available" (click)="addToCart(item)">
                Add to Cart — \${{ ((item.discountPrice ?? item.price) * quantity()).toFixed(2) }}
              </button>
            </div>
          </div>
        </div>
      } @else {
        <div class="card empty">
          <h2>Product Not Found</h2>
          <p>This item may have been removed from the menu.</p>
          <a routerLink="/menu" class="btn btn-primary">Browse Menu</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-wrap { padding: 36px 20px; min-height: 70vh; }
    .back-link { display: inline-block; margin-bottom: 20px; font-weight: 600; color: var(--text-muted); }
    .back-link:hover { color: var(--primary); }
    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      overflow: hidden;
    }
    .img-col img {
      width: 100%;
      height: 100%;
      min-height: 380px;
      max-height: 500px;
      object-fit: cover;
    }
    .info-col {
      padding: 36px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .cat-badge {
      display: inline-block;
      width: fit-content;
      background: var(--primary-light);
      color: var(--primary);
      font-weight: 700;
      font-size: 0.78rem;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 12px;
      text-transform: uppercase;
    }
    .info-col h1 { font-size: 2rem; margin-bottom: 10px; }
    .meta {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--text-muted);
      font-size: 0.9rem;
      margin-bottom: 18px;
    }
    .rating { color: #F59E0B; font-weight: 700; }
    .avail { color: var(--success); font-weight: 600; }
    .desc { color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 24px; }
    .price-row { display: flex; align-items: baseline; gap: 12px; margin-bottom: 28px; }
    .price-now { font-size: 2rem; font-weight: 800; color: var(--secondary); }
    .price-old { font-size: 1.2rem; color: var(--text-muted); text-decoration: line-through; }
    .actions-row { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; }
    .qty-box {
      display: flex;
      align-items: center;
      border: 1.5px solid var(--border-color);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }
    .qty-box button {
      width: 40px;
      height: 44px;
      border: none;
      background: #F9FAFB;
      font-size: 1.2rem;
      font-weight: 700;
      cursor: pointer;
    }
    .qty-box span { width: 44px; text-align: center; font-weight: 700; }
    .btn-lg { padding: 12px 24px; flex: 1; min-width: 200px; }
    .empty { padding: 48px; text-align: center; }
    @media (max-width: 768px) {
      .details-grid { grid-template-columns: 1fr; }
      .info-col { padding: 24px; }
    }
  `],
})
export class ProductDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cart = inject(CartService);
  private toast = inject(ToastService);

  product = signal<Product | undefined>(undefined);
  quantity = signal(1);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.product.set(this.productService.getById(id));
    }
  }

  inc(): void {
    this.quantity.update((q) => q + 1);
  }

  dec(): void {
    this.quantity.update((q) => (q > 1 ? q - 1 : 1));
  }

  addToCart(item: Product): void {
    this.cart.addToCart(item, this.quantity());
    this.toast.show(`${this.quantity()}x ${item.name} added to cart!`);
  }
}
