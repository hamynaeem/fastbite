import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { HomeComponent } from './features/customer/home/home';
import { MenuComponent } from './features/customer/menu/menu';
import { ProductDetailsComponent } from './features/customer/product-details/product-details';
import { CartComponent } from './features/customer/cart/cart';
import { CheckoutComponent } from './features/customer/checkout/checkout';
import { MyOrdersComponent } from './features/customer/my-orders/my-orders';
import { MyProfileComponent } from './features/customer/my-profile/my-profile';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { AdminLoginComponent } from './features/auth/admin-login/admin-login';
import { AdminLayoutComponent } from './features/admin/admin-layout/admin-layout';
import { AdminDashboardComponent } from './features/admin/dashboard/dashboard';
import { AdminProductsComponent } from './features/admin/products/admin-products';
import { AdminCategoriesComponent } from './features/admin/categories/admin-categories';
import { AdminOrdersComponent } from './features/admin/orders/admin-orders';
import { AdminCustomersComponent } from './features/admin/customers/admin-customers';
import { AdminSettingsComponent } from './features/admin/settings/admin-settings';
import { SplashComponent } from './features/auth/login/splah';

export const routes: Routes = [
  {path: '', component: SplashComponent},
  { path: 'Home', component: HomeComponent },
  { path: 'menu', component: MenuComponent },
  { path: 'product/:id', component: ProductDetailsComponent },
  { path: 'cart', component: CartComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'my-orders', component: MyOrdersComponent, canActivate: [authGuard] },
  { path: 'my-profile', component: MyProfileComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'admin/login', component: AdminLoginComponent },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'orders', component: AdminOrdersComponent },
      { path: 'customers', component: AdminCustomersComponent },
      { path: 'settings', component: AdminSettingsComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
