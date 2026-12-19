import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Category Management</h1>
        <p>Organize your menu into clear, appetizing food categories.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Category</button>
    </div>

    @if (showForm()) {
      <div class="card form-panel">
        <h3>{{ editingId() ? 'Edit Category' : 'Add Category' }}</h3>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Category Name</label>
              <input type="text" class="form-control" formControlName="name" placeholder="e.g. Tacos" />
            </div>
            <div class="form-group">
              <label class="form-label">Icon (Emoji)</label>
              <input type="text" class="form-control" formControlName="icon" placeholder="🌮" />
            </div>
            <div class="form-group full">
              <label class="form-label">Description</label>
              <input type="text" class="form-control" formControlName="description" placeholder="Short description" />
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Save</button>
            <button type="button" class="btn btn-outline" (click)="showForm.set(false)">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="cat-grid">
      @for (cat of categoryService.categories(); track cat.id) {
        <div class="card cat-card">
          <div class="cat-top">
            <span class="icon">{{ cat.icon }}</span>
            <div class="actions">
              <button class="btn btn-outline btn-sm" (click)="openEdit(cat)">Edit</button>
              <button class="btn btn-danger btn-sm" (click)="deleteCat(cat)">Delete</button>
            </div>
          </div>
          <h3>{{ cat.name }}</h3>
          <p>{{ cat.description }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
    .page-head h1 { font-size: 1.75rem; margin-bottom: 4px; }
    .page-head p { color: var(--text-muted); margin: 0; }
    .form-panel { padding: 24px; margin-bottom: 24px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .full { grid-column: 1 / -1; }
    .form-actions { display: flex; gap: 12px; margin-top: 12px; }
    .cat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 18px; }
    .cat-card { padding: 20px; }
    .cat-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .icon { font-size: 2rem; }
    .actions { display: flex; gap: 8px; }
    .cat-card h3 { margin: 0 0 6px; font-size: 1.1rem; }
    .cat-card p { margin: 0; font-size: 0.85rem; color: var(--text-muted); }
  `],
})
export class AdminCategoriesComponent {
  categoryService = inject(CategoryService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  showForm = signal(false);
  editingId = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    icon: ['🍽️', Validators.required],
    description: ['', Validators.required],
  });

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', icon: '🍽️', description: '' });
    this.showForm.set(true);
  }

  openEdit(cat: Category): void {
    this.editingId.set(cat.id);
    this.form.patchValue({ name: cat.name, icon: cat.icon, description: cat.description });
    this.showForm.set(true);
  }

  save(): void {
    if (this.form.invalid) return;
    const val = this.form.getRawValue();
    const id = this.editingId();
    if (id) {
      this.categoryService.update(id, val);
      this.toast.show('Category updated!');
    } else {
      this.categoryService.add(val);
      this.toast.show('Category added!');
    }
    this.showForm.set(false);
  }

  deleteCat(cat: Category): void {
    this.categoryService.delete(cat.id);
    this.toast.show(`${cat.name} deleted.`, 'info');
  }
}
