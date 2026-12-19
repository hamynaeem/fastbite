import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="checkout-stage">
      <!-- Ambient refractive orbs -->
      <div class="ambient-orb orb-1" aria-hidden="true"></div>
      <div class="ambient-orb orb-2" aria-hidden="true"></div>

      <div class="container page-wrap">
        <!-- Header -->
        <div class="checkout-header">
          <div>
            <span class="glass-eyebrow">⚡ Secure FastBite Checkout</span>
            <h1>Complete Your Order</h1>
          </div>
          <a routerLink="/cart" class="glass-back-pill">
            <span aria-hidden="true">←</span>
            <span>Back to Cart</span>
          </a>
        </div>

        @if (cart.items().length === 0) {
          <div class="liquid-card empty-card">
            <div class="glass-sheen" aria-hidden="true"></div>
            <div class="empty-icon" aria-hidden="true">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some flame-grilled burgers or stone-baked pizzas before checking out.</p>
            <a routerLink="/menu" class="glass-btn btn-primary-glass">
              <span>Browse Full Menu</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        } @else {
          <div class="checkout-grid">
            <!-- Left Column: Delivery & Payment Form -->
            <form class="liquid-card form-card" [formGroup]="form" (ngSubmit)="placeOrder()">
              <div class="glass-sheen" aria-hidden="true"></div>

              <!-- Step 1: Delivery Information -->
              <div class="form-section">
                <div class="section-badge-row">
                  <span class="step-num">1</span>
                  <div>
                    <h3>Delivery Details</h3>
                    <p>Where should our rider bring your hot meal?</p>
                  </div>
                </div>

                <div class="input-grid-2">
                  <div class="form-group">
                    <label class="form-label" for="customerName">Full Name</label>
                    <input
                      id="customerName"
                      type="text"
                      class="glass-input"
                      formControlName="customerName"
                      placeholder="e.g. Ali Raza"
                    />
                    @if (form.controls.customerName.touched && form.controls.customerName.invalid) {
                      <span class="error-text">Full name is required.</span>
                    }
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="phone">Phone Number</label>
                    <input
                      id="phone"
                      type="tel"
                      class="glass-input"
                      formControlName="phone"
                      placeholder="+92 300 1234567"
                    />
                    @if (form.controls.phone.touched && form.controls.phone.invalid) {
                      <span class="error-text">Valid phone number is required.</span>
                    }
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="address">Street Address &amp; Landmark</label>
                  <textarea
                    id="address"
                    class="glass-input glass-textarea"
                    rows="3"
                    formControlName="address"
                    placeholder="House #, Street, Sector / Block, City"
                  ></textarea>
                  @if (form.controls.address.touched && form.controls.address.invalid) {
                    <span class="error-text">Delivery address is required.</span>
                  }
                </div>

                <div class="form-group mb-0">
                  <label class="form-label" for="notes">Rider Instructions (Optional)</label>
                  <input
                    id="notes"
                    type="text"
                    class="glass-input"
                    formControlName="notes"
                    placeholder="e.g. Ring the doorbell, extra ketchup packets..."
                  />
                </div>
              </div>

              <div class="glass-divider"></div>

              <!-- Step 2: Payment Method Selector -->
              <div class="form-section">
                <div class="section-badge-row">
                  <span class="step-num">2</span>
                  <div>
                    <h3>Payment Method</h3>
                    <p>Choose how you would like to pay</p>
                  </div>
                </div>

                <div class="payment-selector">
                  <!-- Option A: Cash on Delivery -->
                  <button
                    type="button"
                    class="pay-option-card"
                    [class.selected]="paymentMethod() === 'Cash on Delivery'"
                    (click)="selectPaymentMethod('Cash on Delivery')"
                  >
                    <div class="pay-option-top">
                      <span class="pay-icon" aria-hidden="true">💵</span>
                      <span class="radio-ring">
                        <span class="radio-dot"></span>
                      </span>
                    </div>
                    <strong>Cash on Delivery</strong>
                    <span>Pay cash when your order arrives</span>
                  </button>

                  <!-- Option B: Credit / Debit Card -->
                  <button
                    type="button"
                    class="pay-option-card"
                    [class.selected]="paymentMethod() === 'Credit / Debit Card'"
                    (click)="selectPaymentMethod('Credit / Debit Card')"
                  >
                    <div class="pay-option-top">
                      <span class="pay-icon" aria-hidden="true">💳</span>
                      <span class="radio-ring">
                        <span class="radio-dot"></span>
                      </span>
                    </div>
                    <strong>Credit / Debit Card</strong>
                    <span>Instant secure payment via Visa / Mastercard</span>
                  </button>
                </div>

                <!-- Dynamic Payment Panel -->
                @if (paymentMethod() === 'Cash on Delivery') {
                  <div class="cod-info-banner">
                    <span class="cod-badge" aria-hidden="true">✓</span>
                    <div>
                      <strong>Zero Advance Payment Required</strong>
                      <p>Please keep exact change of <strong>\${{ cart.total().toFixed(2) }}</strong> ready for the delivery rider.</p>
                    </div>
                  </div>
                } @else {
                  <div class="card-payment-drawer">
                    <!-- Live Virtual Glass Card Preview -->
                    <div class="virtual-card">
                      <div class="vc-top">
                        <span class="vc-chip" aria-hidden="true"></span>
                        <span class="vc-brand">{{ detectedCardBrand() }}</span>
                      </div>
                      <div class="vc-number">
                        {{ form.controls.cardNumber.value || '•••• •••• •••• ••••' }}
                      </div>
                      <div class="vc-bottom">
                        <div>
                          <small>CARD HOLDER</small>
                          <span>{{ (form.controls.cardName.value || form.controls.customerName.value || 'YOUR NAME').toUpperCase() }}</span>
                        </div>
                        <div>
                          <small>EXPIRES</small>
                          <span>{{ form.controls.cardExpiry.value || 'MM/YY' }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Card Inputs -->
                    <div class="form-group">
                      <label class="form-label" for="cardName">Name on Card</label>
                      <input
                        id="cardName"
                        type="text"
                        class="glass-input"
                        formControlName="cardName"
                        placeholder="Name printed on card"
                      />
                      @if (form.controls.cardName.touched && form.controls.cardName.invalid) {
                        <span class="error-text">Cardholder name is required.</span>
                      }
                    </div>

                    <div class="form-group">
                      <label class="form-label" for="cardNumber">Card Number</label>
                      <input
                        id="cardNumber"
                        type="text"
                        inputmode="numeric"
                        maxlength="19"
                        class="glass-input mono-input"
                        formControlName="cardNumber"
                        (input)="formatCardNumber($event)"
                        placeholder="4532 •••• •••• 8890"
                      />
                      @if (form.controls.cardNumber.touched && form.controls.cardNumber.invalid) {
                        <span class="error-text">Enter a valid 16-digit card number.</span>
                      }
                    </div>

                    <div class="input-grid-2">
                      <div class="form-group mb-0">
                        <label class="form-label" for="cardExpiry">Expiry Date</label>
                        <input
                          id="cardExpiry"
                          type="text"
                          inputmode="numeric"
                          maxlength="5"
                          class="glass-input mono-input"
                          formControlName="cardExpiry"
                          (input)="formatExpiry($event)"
                          placeholder="MM/YY"
                        />
                        @if (form.controls.cardExpiry.touched && form.controls.cardExpiry.invalid) {
                          <span class="error-text">Use MM/YY format.</span>
                        }
                      </div>

                      <div class="form-group mb-0">
                        <label class="form-label" for="cardCvv">Security Code (CVV)</label>
                        <input
                          id="cardCvv"
                          type="password"
                          inputmode="numeric"
                          maxlength="4"
                          class="glass-input mono-input"
                          formControlName="cardCvv"
                          placeholder="•••"
                        />
                        @if (form.controls.cardCvv.touched && form.controls.cardCvv.invalid) {
                          <span class="error-text">3 or 4 digit CVV required.</span>
                        }
                      </div>
                    </div>
                  </div>
                }
              </div>

              <button
                type="submit"
                class="glass-btn btn-primary-glass submit-btn"
                [disabled]="form.invalid || submitting()"
              >
                @if (submitting()) {
                  <span>Processing Order...</span>
                } @else if (paymentMethod() === 'Credit / Debit Card') {
                  <span>🔒 Pay &amp; Place Order — \${{ cart.total().toFixed(2) }}</span>
                } @else {
                  <span>Place Order (COD) — \${{ cart.total().toFixed(2) }}</span>
                }
              </button>
            </form>

            <!-- Right Column: Sticky Order Summary -->
            <aside class="liquid-card summary-card">
              <div class="glass-sheen" aria-hidden="true"></div>

              <div class="summary-head">
                <h3>Order Summary</h3>
                <span class="count-pill">{{ cart.totalItems() }} items</span>
              </div>

              <div class="items-list">
                @for (item of cart.items(); track item.product.id) {
                  <div class="sum-item">
                    <div class="item-left">
                      <img [src]="item.product.image" [alt]="item.product.name" class="item-thumb" />
                      <div>
                        <span class="item-name">{{ item.product.name }}</span>
                        <small class="item-qty">Qty: {{ item.quantity }} × \${{ (item.product.discountPrice ?? item.product.price).toFixed(2) }}</small>
                      </div>
                    </div>
                    <strong class="item-price">
                      \${{ ((item.product.discountPrice ?? item.product.price) * item.quantity).toFixed(2) }}
                    </strong>
                  </div>
                }
              </div>

              <div class="glass-divider"></div>

              <div class="totals-box">
                <div class="sum-row">
                  <span>Subtotal</span>
                  <span>\${{ cart.subtotal().toFixed(2) }}</span>
                </div>
                <div class="sum-row">
                  <span>Delivery Fee</span>
                  <span>
                    @if (cart.deliveryCharge() === 0) {
                      <span class="free-badge">FREE</span>
                    } @else {
                      \${{ cart.deliveryCharge().toFixed(2) }}
                    }
                  </span>
                </div>
                <div class="sum-row">
                  <span>Selected Payment</span>
                  <span class="pay-tag">{{ paymentMethod() === 'Credit / Debit Card' ? '💳 Card' : '💵 COD' }}</span>
                </div>

                <div class="glass-divider"></div>

                <div class="sum-row total">
                  <span>Total Payable</span>
                  <span>\${{ cart.total().toFixed(2) }}</span>
                </div>
              </div>

              <div class="trust-strip">
                <span>🛡️ SSL Encrypted</span>
                <span>🔥 Est. Delivery: 25–30 mins</span>
              </div>
            </aside>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .checkout-stage {
      position: relative;
      overflow: hidden;
      min-height: 78vh;
      background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
    }

    .ambient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(85px);
      pointer-events: none;
      z-index: 0;
    }

    .orb-1 {
      width: 420px;
      height: 420px;
      top: -60px;
      right: -80px;
      background: color-mix(in srgb, var(--primary, #ff5a1f) 18%, transparent);
    }

    .orb-2 {
      width: 360px;
      height: 360px;
      bottom: 40px;
      left: -80px;
      background: rgba(16, 185, 129, 0.14);
    }

    .page-wrap {
      position: relative;
      z-index: 1;
      padding: 36px 20px 64px;
    }

    /* Header */
    .checkout-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 28px;
    }

    .glass-eyebrow {
      display: inline-block;
      padding: 5px 13px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 10%, rgba(255, 255, 255, 0.8));
      border: 1px solid rgba(255, 255, 255, 0.9);
      margin-bottom: 8px;
    }

    .checkout-header h1 {
      font-size: clamp(1.85rem, 3.2vw, 2.4rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--secondary, #0f172a);
      margin: 0;
    }

    .glass-back-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 16px;
      border-radius: 999px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.75);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 255, 255, 0.92);
      box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.08);
      transition: transform 0.2s ease, color 0.2s ease;
    }

    .glass-back-pill:hover {
      transform: translateX(-3px);
      color: var(--primary, #ff5a1f);
    }

    /* Liquid Glass Containers */
    .liquid-card {
      position: relative;
      overflow: hidden;
      border-radius: 28px;
      background: linear-gradient(
        145deg,
        rgba(255, 255, 255, 0.82) 0%,
        rgba(255, 255, 255, 0.56) 100%
      );
      backdrop-filter: blur(24px) saturate(185%);
      -webkit-backdrop-filter: blur(24px) saturate(185%);
      border: 1px solid rgba(255, 255, 255, 0.9);
      box-shadow:
        0 20px 44px -12px rgba(15, 23, 42, 0.1),
        inset 0 1.5px 1px rgba(255, 255, 255, 1);
    }

    .glass-sheen {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.45) 0%,
        transparent 55%
      );
    }

    .checkout-grid {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 28px;
      align-items: start;
    }

    .form-card {
      padding: 32px;
    }

    .summary-card {
      padding: 28px;
      position: sticky;
      top: 94px;
    }

    .form-section,
    .summary-head,
    .items-list,
    .totals-box,
    .trust-strip,
    .submit-btn {
      position: relative;
      z-index: 2;
    }

    .section-badge-row {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 22px;
    }

    .step-num {
      width: 34px;
      height: 34px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 0.92rem;
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 84%, #ffffff),
        var(--primary, #ff5a1f)
      );
      box-shadow: 0 6px 14px color-mix(in srgb, var(--primary, #ff5a1f) 32%, transparent);
    }

    .section-badge-row h3 {
      margin: 0 0 2px;
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--secondary, #0f172a);
    }

    .section-badge-row p {
      margin: 0;
      font-size: 0.84rem;
      color: var(--text-muted, #64748b);
    }

    /* Inputs */
    .input-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .mb-0 {
      margin-bottom: 0;
    }

    .form-label {
      display: block;
      font-size: 0.83rem;
      font-weight: 700;
      color: var(--secondary, #1e293b);
      margin-bottom: 6px;
    }

    .glass-input {
      width: 100%;
      box-sizing: border-box;
      padding: 12px 15px;
      border-radius: 14px;
      font: inherit;
      font-size: 0.92rem;
      color: var(--secondary, #0f172a);
      background: rgba(255, 255, 255, 0.72);
      border: 1px solid rgba(15, 23, 42, 0.1);
      box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: all 0.2s ease;
    }

    .glass-input:focus {
      outline: none;
      background: #fff;
      border-color: var(--primary, #ff5a1f);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary, #ff5a1f) 16%, transparent);
    }

    .glass-textarea {
      resize: vertical;
      min-height: 82px;
    }

    .mono-input {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      letter-spacing: 0.04em;
    }

    .error-text {
      display: block;
      margin-top: 5px;
      font-size: 0.78rem;
      font-weight: 600;
      color: #dc2626;
    }

    .glass-divider {
      height: 1px;
      margin: 24px 0;
      background: rgba(15, 23, 42, 0.08);
    }

    /* Payment Method Selector Cards */
    .payment-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 18px;
    }

    .pay-option-card {
      text-align: left;
      padding: 16px;
      border-radius: 18px;
      cursor: pointer;
      font: inherit;
      background: rgba(255, 255, 255, 0.6);
      border: 1.5px solid rgba(15, 23, 42, 0.08);
      transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pay-option-card:hover {
      background: rgba(255, 255, 255, 0.9);
      transform: translateY(-2px);
    }

    .pay-option-card.selected {
      background: color-mix(in srgb, var(--primary, #ff5a1f) 7%, rgba(255, 255, 255, 0.95));
      border-color: var(--primary, #ff5a1f);
      box-shadow: 0 10px 22px -8px color-mix(in srgb, var(--primary, #ff5a1f) 28%, transparent);
    }

    .pay-option-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .pay-icon {
      width: 36px;
      height: 36px;
      border-radius: 11px;
      display: grid;
      place-items: center;
      font-size: 1.15rem;
      background: rgba(255, 255, 255, 0.9);
      box-shadow: 0 4px 10px rgba(15, 23, 42, 0.06);
    }

    .radio-ring {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid rgba(15, 23, 42, 0.25);
      display: grid;
      place-items: center;
      transition: border-color 0.2s ease;
    }

    .pay-option-card.selected .radio-ring {
      border-color: var(--primary, #ff5a1f);
    }

    .radio-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary, #ff5a1f);
      transform: scale(0);
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pay-option-card.selected .radio-dot {
      transform: scale(1);
    }

    .pay-option-card strong {
      display: block;
      font-size: 0.95rem;
      color: var(--secondary, #0f172a);
      margin-bottom: 3px;
    }

    .pay-option-card span:last-child {
      display: block;
      font-size: 0.79rem;
      color: var(--text-muted, #64748b);
      line-height: 1.35;
    }

    /* COD Info Banner */
    .cod-info-banner {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px 18px;
      border-radius: 18px;
      background: rgba(16, 185, 129, 0.09);
      border: 1px solid rgba(16, 185, 129, 0.25);
      margin-bottom: 24px;
    }

    .cod-badge {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-weight: 800;
      color: #fff;
      background: #10b981;
    }

    .cod-info-banner strong {
      display: block;
      font-size: 0.9rem;
      color: #065f46;
      margin-bottom: 2px;
    }

    .cod-info-banner p {
      margin: 0;
      font-size: 0.83rem;
      color: #047857;
    }

    /* Card Payment Drawer & Virtual Card */
    .card-payment-drawer {
      padding: 20px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.85);
      margin-bottom: 24px;
    }

    .virtual-card {
      padding: 20px 22px;
      border-radius: 18px;
      margin-bottom: 20px;
      color: #fff;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #334155 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 16px 32px -10px rgba(15, 23, 42, 0.35);
    }

    .vc-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 22px;
    }

    .vc-chip {
      width: 36px;
      height: 26px;
      border-radius: 6px;
      background: linear-gradient(135deg, #fde68a, #f59e0b);
      opacity: 0.9;
    }

    .vc-brand {
      font-weight: 800;
      font-size: 0.85rem;
      letter-spacing: 0.08em;
      color: #e2e8f0;
    }

    .vc-number {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 1.2rem;
      letter-spacing: 0.12em;
      margin-bottom: 20px;
    }

    .vc-bottom {
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }

    .vc-bottom small {
      display: block;
      font-size: 0.62rem;
      letter-spacing: 0.08em;
      color: #94a3b8;
      margin-bottom: 2px;
    }

    .vc-bottom span {
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.05em;
    }

    /* Submit Button */
    .glass-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 50px;
      padding: 0 24px;
      border-radius: 999px;
      font: inherit;
      font-size: 0.98rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.72);
      transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
    }

    .btn-primary-glass {
      color: #fff;
      background: linear-gradient(
        135deg,
        color-mix(in srgb, var(--primary, #ff5a1f) 86%, #ffffff) 0%,
        var(--primary, #ff5a1f) 100%
      );
      box-shadow:
        0 10px 24px -6px color-mix(in srgb, var(--primary, #ff5a1f) 45%, transparent),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.78);
    }

    .btn-primary-glass:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 14px 28px -6px color-mix(in srgb, var(--primary, #ff5a1f) 55%, transparent);
    }

    .btn-primary-glass:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .submit-btn {
      width: 100%;
    }

    /* Order Summary */
    .summary-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .summary-head h3 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--secondary, #0f172a);
    }

    .count-pill {
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--primary, #ff5a1f);
      background: color-mix(in srgb, var(--primary, #ff5a1f) 12%, #fff);
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 290px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .sum-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .item-left {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .item-thumb {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid rgba(255, 255, 255, 0.9);
    }

    .item-name {
      display: block;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--secondary, #0f172a);
    }

    .item-qty {
      font-size: 0.78rem;
      color: var(--text-muted, #64748b);
    }

    .item-price {
      font-size: 0.92rem;
      color: var(--secondary, #0f172a);
    }

    .sum-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      font-size: 0.9rem;
      color: var(--text-muted, #64748b);
    }

    .free-badge {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 800;
      color: #059669;
      background: rgba(16, 185, 129, 0.14);
    }

    .pay-tag {
      font-weight: 700;
      color: var(--secondary, #0f172a);
    }

    .sum-row.total {
      margin-bottom: 0;
      font-size: 1.22rem;
      font-weight: 800;
      color: var(--secondary, #0f172a);
    }

    .trust-strip {
      margin-top: 18px;
      padding-top: 14px;
      border-top: 1px solid rgba(15, 23, 42, 0.06);
      display: flex;
      justify-content: space-between;
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--text-muted, #64748b);
    }

    /* Empty State */
    .empty-card {
      padding: 56px 24px;
      text-align: center;
      max-width: 480px;
      margin: 24px auto;
    }

    .empty-icon {
      font-size: 2.6rem;
      margin-bottom: 12px;
    }

    .empty-card h2 {
      margin: 0 0 8px;
      color: var(--secondary, #0f172a);
    }

    .empty-card p {
      margin: 0 0 22px;
      color: var(--text-muted, #64748b);
    }

    @media (max-width: 860px) {
      .checkout-grid {
        grid-template-columns: 1fr;
      }
      .summary-card {
        position: static;
      }
    }

    @media (max-width: 560px) {
      .form-card,
      .summary-card {
        padding: 22px 18px;
      }
      .input-grid-2,
      .payment-selector {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class CheckoutComponent implements OnInit {
  cart = inject(CartService);
  private auth = inject(AuthService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  paymentMethod = signal<'Cash on Delivery' | 'Credit / Debit Card'>('Cash on Delivery');
  submitting = signal(false);

  form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    address: ['', [Validators.required]],
    notes: [''],
    cardName: [''],
    cardNumber: [''],
    cardExpiry: [''],
    cardCvv: [''],
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.form.patchValue({
        customerName: user.name,
        phone: user.phone || '',
        address: user.address || '',
        cardName: user.name,
      });
    }
  }

  selectPaymentMethod(method: 'Cash on Delivery' | 'Credit / Debit Card'): void {
    this.paymentMethod.set(method);
    const { cardName, cardNumber, cardExpiry, cardCvv } = this.form.controls;

    if (method === 'Credit / Debit Card') {
      cardName.setValidators([Validators.required]);
      cardNumber.setValidators([Validators.required, Validators.pattern(/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/)]);
      cardExpiry.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]);
      cardCvv.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
    } else {
      cardName.clearValidators();
      cardNumber.clearValidators();
      cardExpiry.clearValidators();
      cardCvv.clearValidators();
    }

    cardName.updateValueAndValidity();
    cardNumber.updateValueAndValidity();
    cardExpiry.updateValueAndValidity();
    cardCvv.updateValueAndValidity();
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    this.form.controls.cardNumber.setValue(formatted, { emitEvent: false });
  }

  formatExpiry(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    this.form.controls.cardExpiry.setValue(formatted, { emitEvent: false });
  }

  detectedCardBrand(): string {
    const num = this.form.controls.cardNumber.value.replace(/\s/g, '');
    if (num.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(num)) return 'MASTERCARD';
    if (/^3[47]/.test(num)) return 'AMEX';
    return 'CARD';
  }

  async placeOrder(): Promise<void> {
    if (this.form.invalid || this.cart.items().length === 0 || this.submitting()) return;

    this.submitting.set(true);
    try {
      const user = this.auth.currentUser();
      const raw = this.form.getRawValue();
      const method = this.paymentMethod();
      const last4 = raw.cardNumber.replace(/\s/g, '').slice(-4);
      const paymentLabel =
        method === 'Credit / Debit Card' && last4
          ? `Card (•••• ${last4})`
          : 'Cash on Delivery';

      await this.cart.syncToBackend();
      const order = await this.orderService.placeOrder({
        customerId: user?.id || 'guest',
        customerName: raw.customerName,
        phone: raw.phone,
        address: raw.notes ? `${raw.address} (Note: ${raw.notes})` : raw.address,
        items: this.cart.items().map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.discountPrice ?? i.product.price,
          quantity: i.quantity,
          image: i.product.image,
        })),
        subtotal: this.cart.subtotal(),
        deliveryCharge: this.cart.deliveryCharge(),
        total: this.cart.total(),
        paymentMethod: paymentLabel as Parameters<typeof this.orderService.placeOrder>[0]['paymentMethod'],
      });

      this.cart.clear();
      this.toast.show(`Order ${order.id} placed via ${paymentLabel}!`);
      this.router.navigate(['/my-orders']);
    } finally {
      this.submitting.set(false);
    }
  }
}