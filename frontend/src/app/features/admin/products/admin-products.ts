import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Product Management</h1>
        <p>Add, edit, or remove menu items. Changes sync immediately to the customer menu.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Product</button>
    </div>

    @if (showForm()) {
      <div class="card form-panel">
        <h3>{{ editingId() ? 'Edit Product' : 'Add New Product' }}</h3>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Product Name</label>
              <input type="text" class="form-control" formControlName="name" placeholder="e.g. Spicy Zinger Burger" />
            </div>

            <div class="form-group">
              <label class="form-label">Category</label>
              <select class="form-control" formControlName="categoryId">
                @for (cat of categoryService.categories(); track cat.id) {
                  <option [value]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Price (\$)</label>
              <input type="number" step="0.01" class="form-control" formControlName="price" />
            </div>

            <div class="form-group">
              <label class="form-label">Discount Price (\$) (Optional)</label>
              <input type="number" step="0.01" class="form-control" formControlName="discountPrice" />
            </div>

            <div class="form-group full">
              <label class="form-label">Description</label>
              <textarea class="form-control" rows="2" formControlName="description"></textarea>
            </div>

            <div class="form-group full">
              <label class="form-label">Product Image URL or Upload</label>
              <div class="img-input-row">
                <input type="text" class="form-control" formControlName="image" placeholder="https://..." />
                <input type="file" accept="image/*" (change)="onFileSelected($event)" />
              </div>
            </div>

            <div class="checks full">
              <label><input type="checkbox" formControlName="featured" /> Featured</label>
              <label><input type="checkbox" formControlName="bestSeller" /> Best Seller</label>
              <label><input type="checkbox" formControlName="available" /> Available in Menu</label>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid">
              {{ editingId() ? 'Update Product' : 'Create Product' }}
            </button>
            <button type="button" class="btn btn-outline" (click)="showForm.set(false)">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="card table-card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Status</th>
              <th>Flags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of productService.products(); track p.id) {
              <tr>
                <td>
                  <div class="prod-cell">
                    <img [src]="p.image" [alt]="p.name" />
                    <strong>{{ p.name }}</strong>
                  </div>
                </td>
                <td>{{ p.categoryName }}</td>
                <td>
                  @if (p.discountPrice && p.discountPrice < p.price) {
                    <strong>\${{ p.discountPrice.toFixed(2) }}</strong>
                    <small class="old">\${{ p.price.toFixed(2) }}</small>
                  } @else {
                    <strong>\${{ p.price.toFixed(2) }}</strong>
                  }
                </td>
                <td>
                  <button
                    class="badge toggle-btn"
                    [class.badge-delivered]="p.available"
                    [class.badge-cancelled]="!p.available"
                    (click)="toggleAvailability(p)"
                  >
                    {{ p.available ? 'Available' : 'Disabled' }}
                  </button>
                </td>
                <td>
                  @if (p.featured) { <span class="badge badge-confirmed">Featured</span> }
                  @if (p.bestSeller) { <span class="badge badge-out">Best</span> }
                </td>
                <td>
                  <div class="row-actions">
                    <button class="btn btn-outline btn-sm" (click)="openEdit(p)">Edit</button>
                    <button class="btn btn-danger btn-sm" (click)="deleteProduct(p)">Delete</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-head h1 { font-size: 1.75rem; margin-bottom: 4px; }
    .page-head p { color: var(--text-muted); margin: 0; }
    .form-panel { padding: 24px; margin-bottom: 24px; }
    .form-panel h3 { margin-bottom: 18px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .full { grid-column: 1 / -1; }
    .img-input-row { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .img-input-row input[type="text"] { flex: 1; min-width: 220px; }
    .checks { display: flex; gap: 24px; flex-wrap: wrap; font-weight: 600; font-size: 0.9rem; }
    .checks label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
    .form-actions { display: flex; gap: 12px; margin-top: 20px; }
    .table-card { padding: 16px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid var(--border-color); vertical-align: middle; }
    th { color: var(--text-muted); font-size: 0.78rem; text-transform: uppercase; }
    .prod-cell { display: flex; align-items: center; gap: 12px; }
    .prod-cell img { width: 44px; height: 44px; border-radius: 8px; object-fit: cover; }
    .old { text-decoration: line-through; color: var(--text-muted); margin-left: 6px; }
    .toggle-btn { border: none; cursor: pointer; }
    .row-actions { display: flex; gap: 8px; }
    @media (max-width: 700px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `],
})
export class AdminProductsComponent {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  showForm = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    price: [9.99, [Validators.required, Validators.min(0.01)]],
    discountPrice: [0],
    categoryId: ['cat-burgers', Validators.required],
    image: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', Validators.required],
    featured: [false],
    bestSeller: [false],
    available: [true],
  });

  openAdd(): void {
    this.editingId.set(null);
    const firstCat = this.categoryService.categories()[0]?.id || 'cat-burgers';
    this.form.reset({
      name: '',
      description: '',
      price: 9.99,
      discountPrice: 0,
      categoryId: firstCat,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
      featured: false,
      bestSeller: false,
      available: true,
    });
    this.showForm.set(true);
  }

  openEdit(p: Product): void {
    this.editingId.set(p.id);
    this.form.patchValue({
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice || 0,
      categoryId: p.categoryId,
      image: p.image,
      featured: p.featured,
      bestSeller: p.bestSeller,
      available: p.available,
    });
    this.showForm.set(true);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.form.patchValue({ image: reader.result });
      }
    };
    reader.readAsDataURL(file);
  }

  save(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    const cat = this.categoryService.getById(val.categoryId);
    const payload = {
      name: val.name,
      description: val.description,
      price: Number(val.price),
      discountPrice: val.discountPrice && val.discountPrice > 0 ? Number(val.discountPrice) : undefined,
      categoryId: val.categoryId,
      categoryName: cat?.name || 'Fast Food',
      image: val.image,
      featured: val.featured,
      bestSeller: val.bestSeller,
      available: val.available,
      rating: 4.8,
      prepTime: '12-15 min',
    };

    const id = this.editingId();
    if (id) {
      this.productService.update(id, payload);
      this.toast.show('Product updated!');
    } else {
      this.productService.add(payload);
      this.toast.show('Product added to menu!');
    }
    this.showForm.set(false);
  }

  toggleAvailability(p: Product): void {
    this.productService.update(p.id, { available: !p.available });
    this.toast.show(`${p.name} is now ${!p.available ? 'available' : 'disabled'}.`, 'info');
  }

  deleteProduct(p: Product): void {
    this.productService.delete(p.id);
    this.toast.show(`${p.name} deleted.`, 'info');
  }
}
