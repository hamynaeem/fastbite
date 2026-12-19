import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { SettingsService } from '../../../core/services/settings.service';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    <div class="home-stage">
      <!-- بیک گراؤنڈ میں رنگین روشنی کے دائرے تاکہ شیشے کا ایفیکٹ نمایاں ہو -->
      <div class="ambient-orb orb-1" aria-hidden="true"></div>
      <div class="ambient-orb orb-2" aria-hidden="true"></div>
      <div class="ambient-orb orb-3" aria-hidden="true"></div>
      <div class="ambient-orb orb-4" aria-hidden="true"></div>

      <!-- 1. Hero Section -->
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-content">
            <span class="glass-eyebrow-pill">
              <span class="pulse-dot" aria-hidden="true"></span>
              <span>🔥 Hot &amp; Fresh Delivery in 25 Mins</span>
            </span>

            <h1>Craving Bold, <span class="highlight">Flame-Grilled</span> Fast Food?</h1>
            <p>
              Welcome to {{ settingsService.settings().name }} — where every burger is smashed to order,
              pizzas are stone-baked, and fries stay crispy to your door.
            </p>

            <div class="hero-actions">
              <a routerLink="/menu" class="glass-btn btn-primary-glass btn-lg">
                <span>Order Now</span>
                <span aria-hidden="true">→</span>
              </a>
              <a
                routerLink="/menu"
                [queryParams]="{ filter: 'deals' }"
                class="glass-btn btn-frosted-glass btn-lg"
              >
                View Special Offers
              </a>
            </div>

            <!-- Frosted Stats Bar -->
            <div class="glass-stats-bar">
              <div class="stat-item">
                <strong>4.9★</strong>
                <span>12k+ Reviews</span>
              </div>
              <div class="stat-item">
                <strong>25 min</strong>
                <span>Avg Delivery</span>
              </div>
              <div class="stat-item">
                <strong>100%</strong>
                <span>Fresh Ingredients</span>
              </div>
            </div>
          </div>

          <!-- Liquid Glass Hero Slider -->
          <div class="hero-visual">
            <div class="glass-slider-frame">
              <div class="glass-sheen" aria-hidden="true"></div>
              <div class="slider-viewport">
                <img
                  [src]="heroSlides[currentSlide()].image"
                  [alt]="heroSlides[currentSlide()].title"
                />
                <div class="slide-vignette" aria-hidden="true"></div>

                <div class="glass-slide-caption">
                  <span class="caption-tag">{{ heroSlides[currentSlide()].tag }}</span>
                  <strong>{{ heroSlides[currentSlide()].title }}</strong>
                </div>

                <button
                  type="button"
                  class="glass-slide-btn prev"
                  (click)="prevSlide()"
                  aria-label="Previous slide"
                >
                  ‹
                </button>
                <button
                  type="button"
                  class="glass-slide-btn next"
                  (click)="nextSlide()"
                  aria-label="Next slide"
                >
                  ›
                </button>

                <div class="glass-dots-track">
                  @for (slide of heroSlides; track slide.title; let i = $index) {
                    <button
                      type="button"
                      class="dot"
                      [class.active]="i === currentSlide()"
                      (click)="currentSlide.set(i)"
                      [attr.aria-label]="'Slide ' + (i + 1)"
                    ></button>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Food Categories -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="section-kicker">Curated Cravings</span>
              <h2>Explore Categories</h2>
              <p>Pick your favorite craving from our freshly prepared menu</p>
            </div>
            <a routerLink="/menu" class="glass-view-all">
              <span>View Full Menu</span>
              <span class="arrow-circle" aria-hidden="true">→</span>
            </a>
          </div>

          <div class="cat-grid">
            @for (cat of categoryService.categories(); track cat.id) {
              <a
                [routerLink]="['/menu']"
                [queryParams]="{ category: cat.id }"
                class="liquid-cat-card"
              >
                <div class="glass-sheen" aria-hidden="true"></div>
                <div class="cat-top-row">
                  <span class="cat-icon-box" aria-hidden="true">{{ cat.icon }}</span>
                  <span class="explore-arrow" aria-hidden="true">↗</span>
                </div>
                <div class="cat-copy">
                  <h3>{{ cat.name }}</h3>
                  <p>{{ cat.description }}</p>
                </div>
              </a>
            }
          </div>
        </div>
      </section>

      <!-- 3. Popular / Featured Food Items -->
      <section class="section section-tinted">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="section-kicker">Crowd Favorites</span>
              <h2>Popular Food Items</h2>
              <p>Chef-curated favorites loved by our regular customers</p>
            </div>
            <a routerLink="/menu" class="glass-view-all">
              <span>Browse All</span>
              <span class="arrow-circle" aria-hidden="true">→</span>
            </a>
          </div>

          <div class="product-grid">
            @for (product of productService.featuredProducts().slice(0, 4); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        </div>
      </section>

      <!-- 4. Special Offers & Discounts -->
      <section class="section">
        <div class="container">
          <div class="liquid-promo-banner">
            <div class="promo-glow" aria-hidden="true"></div>
            <div class="glass-sheen" aria-hidden="true"></div>

            <div class="promo-copy">
              <span class="promo-tag">⚡ LIMITED TIME DEALS</span>
              <h2>Save Big on Combo Favorites</h2>
              <p>Grab freshly discounted burgers, pizzas, and shakes before they sell out.</p>
            </div>
            <a routerLink="/menu" class="glass-btn btn-primary-glass promo-cta">
              <span>Shop Deals</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div class="product-grid">
            @for (product of productService.discountedProducts().slice(0, 4); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        </div>
      </section>

      <!-- 5. Best-Selling Products -->
      <section class="section section-tinted">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="section-kicker">Trending Now</span>
              <h2>Best-Selling Products</h2>
              <p>Our top-ordered items this week</p>
            </div>
            <a routerLink="/menu" class="glass-view-all">
              <span>See More</span>
              <span class="arrow-circle" aria-hidden="true">→</span>
            </a>
          </div>

          <div class="product-grid">
            @for (product of productService.bestSellers().slice(0, 4); track product.id) {
              <app-product-card [product]="product" />
            }
          </div>
        </div>
      </section>

      <!-- 6. Restaurant Introduction -->
      <section class="section">
        <div class="container">
          <div class="liquid-intro-card">
            <div class="glass-sheen" aria-hidden="true"></div>

            <div class="intro-grid">
              <div class="intro-img-frame">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"
                  alt="FastBite Kitchen"
                  loading="lazy"
                />
              </div>

              <div class="intro-content">
                <span class="glass-eyebrow-pill">About {{ settingsService.settings().name }}</span>
                <h2>Crafted Fast, Never Compromised</h2>
                <p>
                  At {{ settingsService.settings().name }}, we believe fast food should be real food.
                  We source 100% grass-fed beef, hand-stretch our pizza dough daily, and prepare every sauce in-house.
                </p>

                <ul class="intro-list">
                  <li>
                    <span class="check-pill" aria-hidden="true">✓</span>
                    <span>Prepared fresh to order — zero heat lamps</span>
                  </li>
                  <li>
                    <span class="check-pill" aria-hidden="true">✓</span>
                    <span>Cash on Delivery &amp; transparent pricing</span>
                  </li>
                  <li>
                    <span class="check-pill" aria-hidden="true">✓</span>
                    <span>Live order status updates from kitchen to doorstep</span>
                  </li>
                </ul>

                <a routerLink="/menu" class="glass-btn btn-dark-glass">
                  <span>Explore Our Menu</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. Customer Reviews -->
      <section class="section section-tinted">
        <div class="container">
          <div class="section-head center">
            <div>
              <span class="section-kicker">Verified Testimonials</span>
              <h2>What Our Customers Say</h2>
              <p>Real feedback from hungry FastBite fans</p>
            </div>
          </div>

          <div class="reviews-grid">
            @for (rev of reviews; track rev.name) {
              <div class="liquid-review-card">
                <div class="glass-sheen" aria-hidden="true"></div>
                <div class="stars-pill" aria-label="5 out of 5 stars">★★★★★</div>
                <p class="review-quote">"{{ rev.comment }}"</p>
                <div class="reviewer">
                  <span class="reviewer-avatar" aria-hidden="true">{{ rev.name.charAt(0) }}</span>
                  <div>
                    <strong>{{ rev.name }}</strong>
                    <span>{{ rev.tag }}</span>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .home-stage {
      position: relative;
      overflow: hidden;
      background: linear-gradient(180deg, #f8fafc 0%, #f3f5f8 50%, #f8fafc 100%);
    }

    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(85px);
      pointer-events: none;
      z-index: 0;
    }

    .orb-1 {
      width: 440px;
      height: 440px;
      top: 40px;
      right: -80px;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 20%, transparent);
    }

    .orb-2 {
      width: 380px;
      height: 380px;
      top: 26%;
      left: -100px;
      background: rgba(245, 158, 11, 0.16);
    }

    .orb-3 {
      width: 420px;
      height: 420px;
      top: 56%;
      right: -90px;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 15%, transparent);
    }

    .orb-4 {
      width: 380px;
      height: 380px;
      bottom: 6%;
      left: 8%;
      background: rgba(16, 185, 129, 0.14);
    }

    .hero,
    .section {
      position: relative;
      z-index: 1;
    }

    /* Hero Section */
    .hero {
      padding: 56px 0 76px;
    }

    .hero-grid {
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      align-items: center;
      gap: 48px;
    }

    .glass-eyebrow-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 15px;
      border-radius: 999px;
      margin-bottom: 18px;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 10%, rgba(255, 255, 255, 0.78));
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 6px 16px color-mix(in srgb, var(--primary, #ff5a1f) 12%, transparent),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }

    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--primary, #ff5a1f);
      box-shadow: 0 0 8px var(--primary, #ff5a1f);
    }

    .hero h1 {
      color: var(--secondary, #0f172a);
      font-size: clamp(2.6rem, 4.8vw, 4.75rem);
      font-weight: 800;
      line-height: 1.04;
      letter-spacing: -0.035em;
      margin: 0 0 20px;
    }

    .highlight {
      color: var(--primary, #ff5a1f);
    }

    .hero p {
      color: var(--text-muted, #475569);
      font-size: 1.05rem;
      line-height: 1.65;
      margin: 0 0 28px;
      max-width: 530px;
    }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 34px;
    }

    /* Liquid Glass Buttons */
    .glass-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      height: 46px;
      padding: 0 22px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.92rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      transition:
        transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.25s ease,
        filter 0.2s ease;
    }

    .glass-btn.btn-lg {
      height: 52px;
      padding: 0 28px;
      font-size: 0.98rem;
    }

    .glass-btn:hover {
      transform: translateY(-2px);
    }

    .btn-primary-glass {
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      box-shadow:
        0 10px 24px -6px color-mix(in srgb, var(--primary, #ff5a1f) 42%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.78);
    }

    .btn-primary-glass:hover {
      filter: brightness(1.05);
      box-shadow:
        0 14px 28px -6px color-mix(in srgb, var(--primary, #ff5a1f) 52%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.92);
    }

    .btn-frosted-glass {
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.72);
      border-color: rgba(255, 255, 255, 0.92);
      box-shadow:
        0 8px 20px -6px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
    }

    .btn-frosted-glass:hover {
      color: var(--primary, #ff5a1f);
      background: rgba(255, 255, 255, 0.92);
    }

    .btn-dark-glass {
      color: #fff;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.96));
      box-shadow:
        0 10px 24px -6px rgba(15, 23, 42, 0.28),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.35);
    }

    /* Frosted Hero Stats Bar */
    .glass-stats-bar {
      display: inline-flex;
      flex-wrap: wrap;
      padding: 14px 22px;
      border-radius: 22px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.44) 100%
      );
      backdrop-filter: blur(20px) saturate(180%);
      -webkit-backdrop-filter: blur(20px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.86);
      box-shadow:
        0 12px 28px -8px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
    }

    .stat-item {
      padding: 0 22px;
      border-right: 1px solid rgba(15, 23, 42, 0.08);
    }

    .stat-item:first-child {
      padding-left: 0;
    }

    .stat-item:last-child {
      padding-right: 0;
      border-right: 0;
    }

    .stat-item strong {
      display: block;
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--secondary, #0f172a);
    }

    .stat-item span {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted, #64748b);
    }

    /* Liquid Glass Slider Frame */
    .glass-slider-frame {
      position: relative;
      padding: 12px;
      border-radius: 32px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.76) 0%,
        rgba(255, 255, 255, 0.38) 100%
      );
      backdrop-filter: blur(24px) saturate(185%);
      -webkit-backdrop-filter: blur(24px) saturate(185%);
      border: 1px solid rgba(255, 255, 255, 0.88);
      box-shadow:
        0 26px 56px -14px rgba(15, 23, 42, 0.18),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
    }

    .slider-viewport {
      position: relative;
      border-radius: 22px;
      overflow: hidden;
    }

    .slider-viewport img {
      width: 100%;
      height: 430px;
      object-fit: cover;
      display: block;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .glass-slider-frame:hover .slider-viewport img {
      transform: scale(1.03);
    }

    .slide-vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        to top,
        rgba(15, 23, 42, 0.55) 0%,
        transparent 45%
      );
    }

    .glass-slide-caption {
      position: absolute;
      bottom: 48px;
      left: 18px;
      padding: 11px 18px;
      border-radius: 16px;
      color: #fff;
      background: rgba(17, 24, 39, 0.62);
      backdrop-filter: blur(18px) saturate(180%);
      -webkit-backdrop-filter: blur(18px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.32);
      box-shadow:
        0 10px 24px rgba(0, 0, 0, 0.22),
        inset 0 1px 0 rgba(255, 255, 255, 0.45);
    }

    .caption-tag {
      display: block;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.6px;
      color: #fdba74;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    .glass-slide-caption strong {
      font-size: 1.02rem;
      font-weight: 700;
    }

    .glass-slide-btn {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.55);
      background: rgba(255, 255, 255, 0.28);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      color: #fff;
      font-size: 1.45rem;
      line-height: 1;
      cursor: pointer;
      display: grid;
      place-items: center;
      box-shadow:
        0 6px 16px rgba(0, 0, 0, 0.18),
        inset 0 1px 0 rgba(255, 255, 255, 0.7);
      transition: all 0.22s ease;
    }

    .glass-slide-btn:hover {
      background: var(--primary, #ff5a1f);
      border-color: rgba(255, 255, 255, 0.8);
      transform: translateY(-50%) scale(1.06);
    }

    .glass-slide-btn.prev { left: 14px; }
    .glass-slide-btn.next { right: 14px; }

    .glass-dots-track {
      position: absolute;
      bottom: 14px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.38);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.28);
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 0;
      background: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      padding: 0;
      transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .dot.active {
      background: #fff;
      width: 22px;
      border-radius: 999px;
      box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
    }

    /* Sections */
    .section {
      padding: 72px 0;
    }

    .section-tinted {
      background: rgba(255, 255, 255, 0.45);
      border-top: 1px solid rgba(255, 255, 255, 0.75);
      border-bottom: 1px solid rgba(255, 255, 255, 0.75);
    }

    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      margin-bottom: 34px;
      gap: 16px;
    }

    .section-head.center {
      justify-content: center;
      text-align: center;
    }

    .section-kicker {
      display: inline-block;
      font-size: 0.74rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--primary, #ff5a1f);
      margin-bottom: 5px;
    }

    .section-head h2 {
      font-size: clamp(1.7rem, 3vw, 2.25rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--secondary, #0f172a);
      margin: 0 0 4px;
    }

    .section-head p {
      color: var(--text-muted, #64748b);
      margin: 0;
      font-size: 0.95rem;
    }

    /* Frosted View-All Pill */
    .glass-view-all {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 7px 9px 7px 17px;
      border-radius: 999px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.74);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 8px 20px -6px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
    }

    .glass-view-all:hover {
      transform: translateY(-2px);
      color: var(--primary, #ff5a1f);
    }

    .arrow-circle {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: #fff;
      font-size: 0.9rem;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 85%, #ffffff),
        var(--primary, #ff5a1f)
      );
      transition: transform 0.25s ease;
    }

    .glass-view-all:hover .arrow-circle {
      transform: translateX(3px);
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.48) 0%,
        rgba(255, 255, 255, 0.05) 40%,
        transparent 65%
      );
    }

    /* Liquid Category Cards */
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 20px;
    }

    .liquid-cat-card {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 18px;
      padding: 22px;
      border-radius: 26px;
      text-decoration: none;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.76) 0%,
        rgba(255, 255, 255, 0.44) 55%,
        rgba(255, 255, 255, 0.62) 100%
      );
      backdrop-filter: blur(22px) saturate(180%);
      -webkit-backdrop-filter: blur(22px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 12px 30px -10px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96);
      transition:
        transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.32s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.3s ease;
    }

    .liquid-cat-card:hover {
      transform: translateY(-6px);
      border-color: #fff;
      box-shadow:
        0 22px 42px -12px rgba(15, 23, 42, 0.14),
        inset 0 2px 2px rgba(255, 255, 255, 1);
    }

    .cat-top-row,
    .cat-copy {
      position: relative;
      z-index: 2;
    }

    .cat-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .cat-icon-box {
      width: 52px;
      height: 52px;
      border-radius: 17px;
      display: grid;
      place-items: center;
      font-size: 1.65rem;
      background: linear-gradient(
        145deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 14%, rgba(255, 255, 255, 0.9)),
        rgba(255, 255, 255, 0.65)
      );
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow:
        0 8px 18px -4px color-mix(in srgb, var(--primary, #ff5a1f) 18%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .liquid-cat-card:hover .cat-icon-box {
      transform: scale(1.08) rotate(-4deg);
    }

    .explore-arrow {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text-muted, #64748b);
      background: rgba(255, 255, 255, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.9);
      transition: all 0.25s ease;
    }

    .liquid-cat-card:hover .explore-arrow {
      color: #fff;
      background: var(--primary, #ff5a1f);
      transform: translate(2px, -2px);
    }

    .cat-copy h3 {
      font-size: 1.08rem;
      font-weight: 800;
      color: var(--secondary, #0f172a);
      margin: 0 0 5px;
      transition: color 0.2s ease;
    }

    .liquid-cat-card:hover .cat-copy h3 {
      color: var(--primary, #ff5a1f);
    }

    .cat-copy p {
      font-size: 0.84rem;
      line-height: 1.48;
      color: var(--text-muted, #64748b);
      margin: 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Product Grid */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 24px;
    }

    /* Smoked Liquid Glass Promo Banner */
    .liquid-promo-banner {
      position: relative;
      overflow: hidden;
      border-radius: 28px;
      padding: 34px 40px;
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 22px;
      background: linear-gradient(
        135deg,
        rgba(17, 27, 21, 0.92) 0%,
        rgba(34, 48, 40, 0.86) 55%,
        rgba(20, 26, 23, 0.94) 100%
      );
      backdrop-filter: blur(26px) saturate(180%);
      -webkit-backdrop-filter: blur(26px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow:
        0 22px 48px -14px rgba(15, 23, 42, 0.3),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.35);
    }

    .promo-glow {
      position: absolute;
      width: 280px;
      height: 280px;
      top: -90px;
      left: 8%;
      border-radius: 50%;
      background: var(--primary, #ff5a1f);
      filter: blur(70px);
      opacity: 0.35;
      pointer-events: none;
    }

    .promo-copy,
    .promo-cta {
      position: relative;
      z-index: 2;
    }

    .promo-tag {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.8px;
      color: #fde68a;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }

    .liquid-promo-banner h2 {
      color: #fff;
      margin: 0 0 6px;
      font-size: clamp(1.45rem, 2.6vw, 1.85rem);
      font-weight: 800;
    }

    .liquid-promo-banner p {
      color: rgba(226, 232, 240, 0.82);
      margin: 0;
      font-size: 0.95rem;
    }

    /* Liquid Glass Restaurant Introduction Card */
    .liquid-intro-card {
      position: relative;
      overflow: hidden;
      padding: 32px;
      border-radius: 32px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.74) 0%,
        rgba(255, 255, 255, 0.42) 100%
      );
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 22px 48px -12px rgba(15, 23, 42, 0.1),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.96);
    }

    .intro-grid {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr 1.05fr;
      gap: 42px;
      align-items: center;
    }

    .intro-img-frame {
      padding: 8px;
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.12);
    }

    .intro-img-frame img {
      border-radius: 18px;
      height: 360px;
      width: 100%;
      object-fit: cover;
      display: block;
    }

    .intro-content h2 {
      font-size: clamp(1.7rem, 2.8vw, 2.15rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--secondary, #0f172a);
      margin: 0 0 14px;
    }

    .intro-content p {
      color: var(--text-muted, #475569);
      line-height: 1.65;
      margin: 0 0 22px;
    }

    .intro-list {
      list-style: none;
      padding: 0;
      margin: 0 0 26px;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    .intro-list li {
      display: flex;
      align-items: center;
      gap: 11px;
      font-size: 0.92rem;
      font-weight: 600;
      color: var(--secondary, #1e293b);
    }

    .check-pill {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 14%, rgba(255, 255, 255, 0.9));
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: 0 3px 8px color-mix(in srgb, var(--primary, #ff5a1f) 15%, transparent);
    }

    /* Liquid Glass Review Cards */
    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }

    .liquid-review-card {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 28px;
      border-radius: 26px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.78) 0%,
        rgba(255, 255, 255, 0.45) 100%
      );
      backdrop-filter: blur(22px) saturate(180%);
      -webkit-backdrop-filter: blur(22px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.86);
      box-shadow:
        0 14px 32px -10px rgba(15, 23, 42, 0.08),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.98);
      transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .liquid-review-card:hover {
      transform: translateY(-4px);
    }

    .stars-pill {
      position: relative;
      z-index: 2;
      display: inline-block;
      align-self: flex-start;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
      font-size: 0.92rem;
      letter-spacing: 1px;
      color: #f59e0b;
      background: rgba(255, 255, 255, 0.75);
      border: 1px solid rgba(255, 255, 255, 0.95);
      box-shadow: inset 0 1px 0 #fff;
    }

    .review-quote {
      position: relative;
      z-index: 2;
      color: var(--secondary, #1e293b);
      font-style: italic;
      line-height: 1.6;
      margin: 0 0 20px;
      flex: 1;
    }

    .reviewer {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 12px;
      padding-top: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.65);
    }

    .reviewer-avatar {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 0.92rem;
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 85%, #ffffff),
        var(--primary, #ff5a1f)
      );
      box-shadow: 0 4px 10px color-mix(in srgb, var(--primary, #ff5a1f) 30%, transparent);
    }

    .reviewer strong {
      display: block;
      font-size: 0.94rem;
      color: var(--secondary, #0f172a);
    }

    .reviewer span {
      font-size: 0.78rem;
      color: var(--text-muted, #64748b);
    }

    @media (max-width: 860px) {
      .hero-grid,
      .intro-grid {
        grid-template-columns: 1fr;
      }
      .slider-viewport img,
      .intro-img-frame img {
        height: 300px;
      }
      .liquid-promo-banner {
        padding: 28px 24px;
        flex-direction: column;
        align-items: flex-start;
      }
      .liquid-intro-card {
        padding: 22px;
        border-radius: 24px;
      }
    }

    @media (max-width: 560px) {
      .cat-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      .glass-stats-bar {
        width: 100%;
        justify-content: space-between;
      }
      .stat-item {
        padding: 0 12px;
      }
    }
  `],
})
export class HomeComponent implements OnInit, OnDestroy {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  settingsService = inject(SettingsService);

  currentSlide = signal(0);
  private timer: ReturnType<typeof setInterval> | null = null;

  heroSlides = [
    {
      tag: 'Signature Smash',
      title: 'Double Smash Cheeseburger',
      image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=900&q=85',
    },
    {
      tag: 'Stone-Baked',
      title: 'Pepperoni Feast Pizza',
      image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=900&q=85',
    },
    {
      tag: 'Crispy & Loaded',
      title: 'Loaded Cheese & Jalapeño Fries',
      image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900&q=85',
    },
    {
      tag: 'Authentic Wrap',
      title: 'Classic Chicken Shawarma',
      image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=900&q=85',
    },
  ];

  ngOnInit(): void {
    this.timer = setInterval(() => this.nextSlide(), 4000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  nextSlide(): void {
    this.currentSlide.update((i) => (i + 1) % this.heroSlides.length);
  }

  prevSlide(): void {
    this.currentSlide.update((i) => (i - 1 + this.heroSlides.length) % this.heroSlides.length);
  }

  reviews = [
    {
      name: 'Marcus Vance',
      tag: 'Verified Customer',
      comment: 'The Double Smash Cheeseburger arrived piping hot in 20 minutes. Easily the best burger in town!',
    },
    {
      name: 'Elena Rostova',
      tag: 'Regular Orderer',
      comment: 'Love how easy it is to customize my order and track it live. The Chicken Shawarma Wrap is a 10/10.',
    },
    {
      name: 'David Kim',
      tag: 'Verified Customer',
      comment: 'Loaded Cheese Fries + Belgian Chocolate Milkshake is my weekend ritual. Always fresh and crispy.',
    },
  ];
}