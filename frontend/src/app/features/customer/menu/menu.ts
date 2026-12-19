import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [FormsModule, ProductCardComponent],
  template: `
    <div class="menu-stage">
      <!-- Ambient refractive light orbs so glass cards have rich color to bend -->
      <div class="ambient-orb orb-primary" aria-hidden="true"></div>
      <div class="ambient-orb orb-amber" aria-hidden="true"></div>
      <div class="ambient-orb orb-emerald" aria-hidden="true"></div>

      <div class="container page-wrap">
        <!-- Deep Smoked Liquid Glass Hero Banner -->
        <header class="liquid-hero">
          <div class="hero-glow" aria-hidden="true"></div>
          <div class="glass-sheen" aria-hidden="true"></div>

          <div class="hero-content">
            <span class="hero-eyebrow">Freshly Prepared · Made to Order</span>
            <h1>Our Fresh Menu</h1>
            <p>Browse all delicious meals, filter by category, or search your cravings.</p>
          </div>

          <div class="hero-stat-pill">
            <span class="stat-count">{{ filteredProducts().length }}</span>
            <span class="stat-label">Items Available</span>
          </div>
        </header>

        <!-- Frosted Search & Sort Control Bar -->
        <div class="liquid-controls">
          <div class="search-wrap">
            <span class="search-icon" aria-hidden="true">🔍</span>
            <input
              type="text"
              class="glass-input"
              placeholder="Search burgers, pizza, shawarma..."
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
            />
            @if (searchQuery()) {
              <button
                type="button"
                class="clear-search-btn"
                (click)="searchQuery.set('')"
                aria-label="Clear search"
              >
                ✕
              </button>
            }
          </div>

          <div class="sort-wrap">
            <select
              class="glass-select"
              [ngModel]="sortBy()"
              (ngModelChange)="sortBy.set($event)"
              aria-label="Sort menu items"
            >
              <option value="default">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <!-- Liquid Glass Category Track -->
        <div class="cat-track-wrap">
          <div class="cat-pills" role="tablist" aria-label="Menu categories">
            <button
              type="button"
              role="tab"
              class="glass-pill"
              [class.active]="selectedCategory() === 'all'"
              [attr.aria-selected]="selectedCategory() === 'all'"
              (click)="selectedCategory.set('all')"
            >
              <span>All Items</span>
              <span class="pill-count">{{ productService.availableProducts().length }}</span>
            </button>

            @for (cat of categoryService.categories(); track cat.id) {
              <button
                type="button"
                role="tab"
                class="glass-pill"
                [class.active]="selectedCategory() === cat.id"
                [attr.aria-selected]="selectedCategory() === cat.id"
                (click)="selectedCategory.set(cat.id)"
              >
                <span aria-hidden="true">{{ cat.icon }}</span>
                <span>{{ cat.name }}</span>
              </button>
            }
          </div>
        </div>

        <!-- Products Grid or Frosted Empty State -->
        @if (filteredProducts().length === 0) {
          <div class="liquid-empty-state">
            <div class="glass-sheen" aria-hidden="true"></div>
            <div class="empty-icon" aria-hidden="true">🍽️</div>
            <h3>No matching food items found</h3>
            <p>Try clearing your search or selecting another category.</p>
            <button type="button" class="glass-primary-btn" (click)="resetFilters()">
              Reset Filters
            </button>
          </div>
        } @else {
          <div class="product-grid">
            @for (product of filteredProducts(); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .menu-stage {
      position: relative;
      overflow: hidden;
      min-height: 75vh;
    }

    /* Ambient refractive orbs behind the page content */
    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      pointer-events: none;
      z-index: 0;
    }

    .orb-primary {
      width: 380px;
      height: 380px;
      top: 180px;
      right: -80px;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 20%, transparent);
    }

    .orb-amber {
      width: 360px;
      height: 360px;
      top: 45%;
      left: -100px;
      background: rgba(245, 158, 11, 0.16);
    }

    .orb-emerald {
      width: 340px;
      height: 340px;
      bottom: 6%;
      right: 12%;
      background: rgba(16, 185, 129, 0.12);
    }

    .page-wrap {
      position: relative;
      z-index: 1;
      padding: 36px 24px 72px;
    }

    /* Smoked Liquid Glass Hero Banner */
    .liquid-hero {
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 24px;
      margin-bottom: 24px;
      padding: 40px 42px;
      border-radius: 30px;
      background: linear-gradient(
        135deg,
        rgba(22, 34, 27, 0.9) 0%,
        rgba(38, 58, 47, 0.84) 55%,
        rgba(17, 27, 21, 0.92) 100%
      );
      backdrop-filter: blur(26px) saturate(180%);
      -webkit-backdrop-filter: blur(26px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow:
        0 22px 48px -14px rgba(15, 23, 42, 0.28),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.36),
        inset 0 -1px 2px rgba(255, 255, 255, 0.08);
    }

    .hero-glow {
      position: absolute;
      width: 280px;
      height: 280px;
      top: -90px;
      right: 10%;
      border-radius: 50%;
      background: var(--primary, #ff5a1f);
      filter: blur(70px);
      opacity: 0.35;
      pointer-events: none;
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.16) 0%,
        rgba(255, 255, 255, 0.03) 38%,
        transparent 62%
      );
    }

    .hero-content {
      position: relative;
      z-index: 2;
      max-width: 580px;
    }

    .hero-eyebrow {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 12px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fde68a;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
    }

    .liquid-hero h1 {
      font-size: clamp(2rem, 4vw, 3.1rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      margin: 0 0 8px;
      color: #fff;
    }

    .liquid-hero p {
      color: rgba(226, 232, 240, 0.82);
      font-size: 0.98rem;
      margin: 0;
      line-height: 1.55;
    }

    .hero-stat-pill {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.24);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
    }

    .stat-count {
      font-size: 1.2rem;
      font-weight: 800;
      color: #fff;
    }

    .stat-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: rgba(226, 232, 240, 0.85);
    }

    /* Frosted Search & Sort Bar */
    .liquid-controls {
      display: flex;
      gap: 12px;
      padding: 10px;
      margin-bottom: 18px;
      flex-wrap: wrap;
      border-radius: 24px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.42) 100%
      );
      backdrop-filter: blur(22px) saturate(180%);
      -webkit-backdrop-filter: blur(22px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.82);
      box-shadow:
        0 12px 28px -8px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.95);
    }

    .search-wrap {
      position: relative;
      flex: 1;
      min-width: 240px;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 15px;
      font-size: 0.92rem;
      pointer-events: none;
      opacity: 0.75;
    }

    .glass-input,
    .glass-select {
      width: 100%;
      height: 46px;
      border-radius: 15px;
      outline: none;
      font: inherit;
      font-size: 0.92rem;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.68);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        inset 0 1.5px 3px rgba(15, 23, 42, 0.04),
        0 1px 0 rgba(255, 255, 255, 0.8);
      transition: all 0.22s ease;
    }

    .glass-input {
      padding: 0 38px 0 42px;
    }

    .glass-input::placeholder {
      color: #94a3b8;
    }

    .glass-input:hover,
    .glass-select:hover {
      background: rgba(255, 255, 255, 0.86);
    }

    .glass-input:focus,
    .glass-select:focus {
      background: rgba(255, 255, 255, 0.96);
      border-color: color-mix(in srgb, var(--primary, #ff5a1f) 55%, #ffffff);
      box-shadow:
        0 0 0 3.5px color-mix(in srgb, var(--primary, #ff5a1f) 15%, transparent),
        inset 0 1px 2px rgba(255, 255, 255, 0.95);
    }

    .clear-search-btn {
      position: absolute;
      right: 10px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.8);
      background: rgba(15, 23, 42, 0.08);
      color: var(--secondary, #0f172a);
      font-size: 0.72rem;
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: background 0.2s ease;
    }

    .clear-search-btn:hover {
      background: rgba(15, 23, 42, 0.16);
    }

    .sort-wrap {
      width: 215px;
    }

    .glass-select {
      padding: 0 14px;
      font-weight: 600;
      cursor: pointer;
    }

    /* Recessed Glass Category Track */
    .cat-track-wrap {
      margin-bottom: 28px;
    }

    .cat-pills {
      display: inline-flex;
      max-width: 100%;
      gap: 6px;
      overflow-x: auto;
      padding: 6px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.44);
      backdrop-filter: blur(18px) saturate(170%);
      -webkit-backdrop-filter: blur(18px) saturate(170%);
      border: 1px solid rgba(255, 255, 255, 0.72);
      box-shadow:
        inset 0 1.5px 3px rgba(15, 23, 42, 0.05),
        0 1px 0 rgba(255, 255, 255, 0.8);
      scrollbar-width: none;
    }

    .cat-pills::-webkit-scrollbar {
      display: none;
    }

    .glass-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 16px;
      border-radius: 999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-muted, #475569);
      font: inherit;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .glass-pill:hover {
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.58);
    }

    /* Active Category Pops as Liquid Droplet */
    .glass-pill.active {
      color: #fff;
      font-weight: 700;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      border-color: rgba(255, 255, 255, 0.65);
      box-shadow:
        0 6px 16px color-mix(in srgb, var(--primary, #ff5a1f) 36%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.75);
    }

    .pill-count {
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 800;
      background: rgba(255, 255, 255, 0.24);
    }

    /* Product Grid */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
      gap: 24px;
    }

    /* Frosted Empty State Card */
    .liquid-empty-state {
      position: relative;
      overflow: hidden;
      text-align: center;
      padding: 60px 24px;
      border-radius: 28px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.42) 100%
      );
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.8);
      box-shadow:
        0 20px 44px -12px rgba(15, 23, 42, 0.1),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.95);
    }

    .empty-icon {
      width: 56px;
      height: 56px;
      margin: 0 auto 14px;
      display: grid;
      place-items: center;
      border-radius: 18px;
      font-size: 1.6rem;
      background: rgba(255, 255, 255, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 8px 18px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    .liquid-empty-state h3 {
      margin: 0 0 6px;
      font-size: 1.25rem;
      color: var(--secondary, #0f172a);
    }

    .liquid-empty-state p {
      color: var(--text-muted, #64748b);
      margin: 0 0 22px;
      font-size: 0.92rem;
    }

    .glass-primary-btn {
      padding: 11px 24px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.9rem;
      font-weight: 700;
      color: #fff;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.6);
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      box-shadow:
        0 8px 20px color-mix(in srgb, var(--primary, #ff5a1f) 38%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.75);
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease;
    }

    .glass-primary-btn:hover {
      transform: translateY(-2px);
      box-shadow:
        0 12px 24px color-mix(in srgb, var(--primary, #ff5a1f) 48%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.9);
    }

    @media (max-width: 640px) {
      .page-wrap {
        padding: 24px 16px 56px;
      }
      .liquid-hero {
        padding: 28px 24px;
        border-radius: 24px;
      }
      .sort-wrap {
        width: 100%;
      }
    }
  `],
})
export class MenuComponent implements OnInit {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);

  searchQuery = signal('');
  selectedCategory = signal<string>('all');
  sortBy = signal<string>('default');

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['category']) {
        this.selectedCategory.set(params['category']);
      }
    });
  }

  filteredProducts = computed(() => {
    let list = this.productService.availableProducts();

    const cat = this.selectedCategory();
    if (cat !== 'all') {
      list = list.filter((p) => p.categoryId === cat);
    }

    const q = this.searchQuery().trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    const sort = this.sortBy();
    const effectivePrice = (p: (typeof list)[number]) => p.discountPrice ?? p.price;

    if (sort === 'price-asc') {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sort === 'price-desc') {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    if (sort === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  });

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.sortBy.set('default');
  }
}