import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-business-settings',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row">
      <!-- Sidebar (Shared logic) -->
      <aside class="w-64 bg-slate-900 flex-col h-screen sticky top-0 z-30 transition-all duration-300 hidden md:flex animate-fade-in">
         <div class="p-6 flex items-center gap-3">
            <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 shrink-0" routerLink="/">
               <mat-icon class="text-xl">confirmation_number</mat-icon>
            </div>
            <span class="text-lg font-black text-white tracking-tighter uppercase italic">Clube Servidor</span>
         </div>

         <nav class="flex-1 px-4 mt-8 space-y-2">
            <a routerLink="/business/dashboard" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all">
               <mat-icon>dashboard</mat-icon>
               <span class="text-sm font-bold">Painel</span>
            </a>
            <a routerLink="/business/create-coupon" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all group">
               <mat-icon class="group-hover:scale-110 transition-transform">add</mat-icon>
               <span class="text-sm font-bold">Criar Oferta</span>
            </a>
            <a routerLink="/business/customers" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all group">
               <mat-icon class="group-hover:scale-110 transition-transform">people</mat-icon>
               <span class="text-sm font-bold">Servidores</span>
            </a>
            <a routerLink="/business/settings" class="flex items-center gap-4 px-4 py-3 bg-white text-slate-900 rounded-xl shadow-xl shadow-white/10 transition-all">
               <mat-icon>settings</mat-icon>
               <span class="text-sm font-bold">Configurações</span>
            </a>
         </nav>

         <div class="p-4 mt-auto mb-6">
            <button (click)="logout()" class="w-full flex items-center gap-4 px-4 py-3 text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
               <mat-icon>logout</mat-icon>
               <span class="text-sm font-bold tracking-tight">Sair da conta</span>
            </button>
         </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto pb-24 md:pb-8">
         <header class="h-[72px] bg-white border-b border-slate-100 px-8 flex items-center justify-between sticky top-0 z-20">
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-widest">Configurações da Empresa</h2>
         </header>

         <div class="p-8">
            <div class="max-w-3xl mx-auto space-y-12">
               <div>
                  <h1 class="text-3xl font-black text-slate-900 tracking-tight italic mb-2">Seu Negócio</h1>
                  <p class="text-slate-500 italic">Gerencie as informações públicas e de faturamento do seu estabelecimento.</p>
               </div>

               <div class="space-y-6">
                  <!-- Business Details -->
                  <div class="bg-white p-10 rounded-[40px] border border-slate-100 shadow-2xl shadow-slate-200/20">
                     <h3 class="text-lg font-black text-slate-900 italic mb-8">Informações Gerais</h3>
                     <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        @if (authService.currentUser$ | async; as user) {
                           <div class="col-span-1 sm:col-span-2">
                              <span class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Nome Fantasia</span>
                              <div class="px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 italic leading-none">{{ user.nome }}</div>
                           </div>
                           <div>
                              <span class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Email de Contato</span>
                              <div class="px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-500">{{ user.email }}</div>
                           </div>
                           <div>
                              <span class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">CNPJ</span>
                              <div class="px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-500">{{ user.cnpj || '00.000.000/0001-00' }}</div>
                           </div>
                        }
                     </div>
                  </div>

                  <!-- Visibility -->
                  <div class="bg-slate-900 p-10 rounded-[40px] shadow-2xl shadow-slate-900/20 text-white overflow-hidden relative">
                     <div class="absolute inset-0 z-0 opacity-10 pointer-events-none">
                        <svg class="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                           <pattern id="diagonal-settings-dark" width="10" height="10" patternUnits="userSpaceOnUse">
                              <path d="M 0 10 L 10 0 M -2 2 L 2 -2" fill="none" stroke="white" stroke-width="0.5"/>
                           </pattern>
                           <rect width="100" height="100" fill="url(#diagonal-settings-dark)"/>
                        </svg>
                     </div>
                     <div class="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                        <div>
                           <h3 class="text-lg font-black italic mb-2">Visibilidade no Clube</h3>
                           <p class="text-white/50 text-xs font-medium max-w-xs">Ao desativar, suas ofertas não aparecerão mais para os servidores públicos nas buscas e destaques.</p>
                        </div>
                        <div class="w-16 h-8 bg-emerald-500 rounded-full relative p-1 cursor-pointer ring-4 ring-emerald-500/20 self-start sm:self-auto shrink-0">
                           <div class="w-6 h-6 bg-white rounded-lg ml-auto shadow-lg shadow-black/20"></div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </main>

      <!-- Mobile Bottom Nav -->
      <div class="fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-white/5 flex items-center justify-around px-2 z-40 md:hidden text-white">
        <a routerLink="/business/dashboard" class="flex flex-col items-center justify-center text-white/50" routerLinkActive="text-white font-black">
          <mat-icon class="text-xl">dashboard</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Painel</span>
        </a>
        <a routerLink="/business/create-coupon" class="flex flex-col items-center justify-center text-white/50" routerLinkActive="text-white font-black">
          <mat-icon class="text-xl">add_box</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Criar Oferta</span>
        </a>
        <a routerLink="/business/customers" class="flex flex-col items-center justify-center text-white/50" routerLinkActive="text-white font-black">
          <mat-icon class="text-xl">people</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Servidores</span>
        </a>
        <a routerLink="/business/settings" class="flex flex-col items-center justify-center text-white/50" routerLinkActive="text-white font-black">
          <mat-icon class="text-xl">settings</mat-icon>
          <span class="text-[8px] uppercase font-black tracking-wider mt-0.5">Ajustes</span>
        </a>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessSettingsComponent {
  public authService = inject(AuthService);
  
  logout() {
    this.authService.logout();
  }
}
