import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-user-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row">
      <!-- Sidebar (Shared logic) -->
      <aside class="w-64 bg-white border-r border-slate-100 flex-col hidden md:flex sticky top-0 h-screen">
         <div class="p-8">
            <div class="flex items-center gap-3 mb-10 group cursor-pointer" routerLink="/">
               <div class="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110">
                  <mat-icon>confirmation_number</mat-icon>
               </div>
               <span class="text-xl font-black italic uppercase tracking-tighter text-slate-900">Clube Servidor</span>
            </div>

            <nav class="space-y-1">
               <a routerLink="/user/dashboard" class="flex items-center gap-3 px-4 py-3.5 text-slate-400 font-bold text-sm rounded-2xl hover:bg-slate-50 hover:text-slate-900 transition-all">
                  <mat-icon>dashboard</mat-icon>
                  Início
               </a>
               <a routerLink="/user/coupons" class="flex items-center gap-3 px-4 py-3.5 text-slate-400 font-bold text-sm rounded-2xl hover:bg-slate-50 hover:text-slate-900 transition-all">
                  <mat-icon>local_activity</mat-icon>
                  Meus Cupons
               </a>
               <a routerLink="/user/favorites" class="flex items-center gap-3 px-4 py-3.5 bg-slate-900 text-white font-bold text-sm rounded-2xl shadow-xl shadow-slate-900/20 transition-all">
                  <mat-icon>favorite</mat-icon>
                  Favoritos
               </a>
               <a routerLink="/user/settings" class="flex items-center gap-3 px-4 py-3.5 text-slate-400 font-bold text-sm rounded-2xl hover:bg-slate-50 hover:text-slate-900 transition-all">
                  <mat-icon>settings</mat-icon>
                  Configurações
               </a>
            </nav>
         </div>

         <div class="mt-auto p-8">
            <button (click)="logout()" class="w-full flex items-center gap-3 px-4 py-3.5 text-rose-500 font-bold text-sm rounded-2xl hover:bg-rose-50 transition-all">
               <mat-icon>logout</mat-icon>
               Sair
            </button>
         </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto pb-24 md:pb-8">
         <header class="h-[72px] bg-white border-b border-slate-100 px-8 flex items-center justify-between sticky top-0 z-20">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-widest">Favoritos</h2>
         </header>

         <div class="p-8">
            <div class="max-w-5xl mx-auto py-20 bg-white rounded-[40px] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
               <div class="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center text-rose-300 mb-6 font-black italic text-3xl">
                  <mat-icon class="text-4xl text-rose-500">favorite</mat-icon>
               </div>
               <h3 class="text-xl font-black text-slate-900 mb-2">Nada por aqui ainda</h3>
               <p class="text-slate-400 text-sm max-w-xs">Favorite os estabelecimentos que você mais gosta para encontrá-los rapidamente.</p>
               <button routerLink="/" class="mt-8 px-8 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] italic">Voltar ao Início</button>
            </div>
         </div>
      </main>

      <!-- Mobile Bottom Nav -->
      <div class="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-100 flex items-center justify-around px-2 z-40 md:hidden">
        <a routerLink="/user/dashboard" class="flex flex-col items-center justify-center text-slate-400" routerLinkActive="text-slate-900 font-black">
          <mat-icon class="text-xl">explore</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Explorar</span>
        </a>
        <a routerLink="/user/coupons" class="flex flex-col items-center justify-center text-slate-400" routerLinkActive="text-slate-900 font-black">
          <mat-icon class="text-xl">local_activity</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Cupons</span>
        </a>
        <a routerLink="/user/favorites" class="flex flex-col items-center justify-center text-slate-400" routerLinkActive="text-slate-900 font-black">
          <mat-icon class="text-xl">favorite</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Favoritos</span>
        </a>
        <a routerLink="/user/settings" class="flex flex-col items-center justify-center text-slate-400" routerLinkActive="text-slate-900 font-black">
          <mat-icon class="text-xl">settings</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Ajustes</span>
        </a>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFavoritesComponent {
  public authService = inject(AuthService);
  
  logout() {
    this.authService.logout();
  }
}
