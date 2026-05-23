import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-business-customers',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row">
      <!-- Sidebar (Shared logic) -->
      <aside class="w-64 bg-slate-900 flex-col h-screen sticky top-0 z-30 transition-all duration-300 hidden md:flex">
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
            <a routerLink="/business/customers" class="flex items-center gap-4 px-4 py-3 bg-white text-slate-900 rounded-xl shadow-xl shadow-white/10 transition-all">
               <mat-icon>people</mat-icon>
               <span class="text-sm font-bold">Servidores</span>
            </a>
            <a routerLink="/business/settings" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all group">
               <mat-icon class="group-hover:scale-110 transition-transform">settings</mat-icon>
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
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-widest">Servidores Públicos</h2>
         </header>

         <div class="p-8">
            <div class="max-w-5xl mx-auto space-y-8">
               <div>
                  <h1 class="text-3xl font-black text-slate-900 tracking-tight italic mb-2">Servidores Conveniados</h1>
                  <p class="text-slate-500">Veja quem são os servidores públicos do clube de vantagens que estão utilizando seus cupons.</p>
               </div>

               <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  @for (cust of mockCustomers; track cust.id) {
                     <div class="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/20 hover:border-slate-900 transition-colors group">
                        <div class="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-6 group-hover:bg-slate-900 group-hover:text-white transition-all">
                           <mat-icon class="text-2xl">person</mat-icon>
                        </div>
                        <h3 class="text-lg font-black text-slate-900 leading-tight mb-1">{{ cust.nome }}</h3>
                        <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{{ cust.cargo }}</p>
                        
                        <div class="pt-6 border-t border-slate-50 flex items-center justify-between">
                           <div>
                              <p class="text-[10px] uppercase font-black text-slate-400 tracking-widest">Uso Total</p>
                              <p class="text-lg font-black text-slate-900 italic">{{ cust.totalUses }} cupons</p>
                           </div>
                           <div class="text-right">
                              <p class="text-[10px] uppercase font-black text-slate-400 tracking-widest">Último uso</p>
                              <p class="text-xs font-bold text-slate-900">{{ cust.lastUse }}</p>
                           </div>
                        </div>
                     </div>
                  }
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
export class BusinessCustomersComponent {
  public authService = inject(AuthService);

  mockCustomers = [
    { id: 1, nome: 'João da Silva', cargo: 'Professor Estadual', totalUses: 12, lastUse: 'Há 2 dias' },
    { id: 2, nome: 'Maria Oliveira', cargo: 'Técnica Judiciária', totalUses: 5, lastUse: 'Ontem' },
    { id: 3, nome: 'Pedro Santos', cargo: 'Policial Civil', totalUses: 8, lastUse: 'Há 1 semana' },
    { id: 4, nome: 'Ana Costa', cargo: 'Enfermeira Municipal', totalUses: 3, lastUse: 'Há 3 dias' },
    { id: 5, nome: 'Carlos Souza', cargo: 'Bombeiro Militar', totalUses: 15, lastUse: 'Há 4 horas' },
  ];
  
  logout() {
    this.authService.logout();
  }
}
