import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing').then(m => m.Landing)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/component').then(m => m.RegisterComponent)
  },
  {
    path: 'user',
    canActivate: [authGuard, roleGuard],
    data: { role: 'CLIENT' },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/user/dashboard/component').then(m => m.UserDashboardComponent)
      },
      {
        path: 'coupons',
        loadComponent: () => import('./features/user/coupons/component').then(m => m.UserCouponsComponent)
      },
      {
        path: 'favorites',
        loadComponent: () => import('./features/user/favorites/component').then(m => m.UserFavoritesComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/user/settings/component').then(m => m.UserSettingsComponent)
      }
    ]
  },
  {
    path: 'business',
    canActivate: [authGuard, roleGuard],
    data: { role: 'BUSINESS' },
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/business/dashboard/component').then(m => m.BusinessDashboardComponent)
      },
      {
        path: 'create-coupon',
        loadComponent: () => import('./features/business/create-coupon/component').then(m => m.BusinessCreateCouponComponent)
      },
      {
        path: 'customers',
        loadComponent: () => import('./features/business/customers/component').then(m => m.BusinessCustomersComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/business/settings/component').then(m => m.BusinessSettingsComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
