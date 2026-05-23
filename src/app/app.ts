import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AuthService} from './core/auth/auth.service';
import {CommonModule} from '@angular/common';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    @if (authService.loading$ | async) {
      <div class="fixed inset-0 flex items-center justify-center bg-white z-[9999]">
        <div class="flex flex-col items-center gap-4">
          <div class="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p class="text-slate-500 font-medium animate-pulse">Carregando CouponHub...</p>
        </div>
      </div>
    }
    <router-outlet></router-outlet>
  `,
  styleUrl: './app.css',
})
export class App {
  authService = inject(AuthService);
}
