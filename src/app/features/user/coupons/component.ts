import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';
import { UserService, UserCoupon } from '../service/user.service';
import { BehaviorSubject, finalize } from 'rxjs';

@Component({
  selector: 'app-user-coupons',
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
               <a routerLink="/user/coupons" class="flex items-center gap-3 px-4 py-3.5 bg-slate-900 text-white font-bold text-sm rounded-2xl shadow-xl shadow-slate-900/20 transition-all">
                  <mat-icon>local_activity</mat-icon>
                  Meus Cupons
               </a>
               <a routerLink="/user/favorites" class="flex items-center gap-3 px-4 py-3.5 text-slate-400 font-bold text-sm rounded-2xl hover:bg-slate-50 hover:text-slate-900 transition-all">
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
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-widest">Meus Cupons</h2>
            <div class="flex items-center gap-3">
               @if (authService.currentUser$ | async; as user) {
                 <p class="text-sm font-black text-slate-900 hidden sm:block">{{ user.nome }}</p>
                 <div class="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-sm">
                   {{ user.nome.charAt(0) }}
                 </div>
               }
            </div>
         </header>

         <div class="p-8">
            <div class="max-w-5xl mx-auto space-y-8">
               <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                     <h1 class="text-3xl font-black text-slate-900 tracking-tight italic mb-2">Cupons & Vantagens</h1>
                     <p class="text-slate-500">Abaixo estão seus cupons resgatados. Utilize-os para obter economias reais no Clube!</p>
                  </div>
                  
                  <!-- Economy summary stat -->
                  <div class="bg-emerald-50 px-6 py-4 rounded-3xl border border-emerald-100 flex items-center gap-4">
                     <div>
                        <p class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Total Economizado</p>
                        <p class="text-xl font-black text-emerald-800 italic leading-none mt-1">R$ {{ (totalSavings$ | async) | number:'1.2-2' }}</p>
                     </div>
                     <mat-icon class="text-emerald-500">price_check</mat-icon>
                  </div>
               </div>

               @if (isLoading$ | async) {
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
                     @for (i of [1,2,3,4]; track i) {
                        <div class="h-40 bg-slate-100 rounded-3xl"></div>
                     }
                  </div>
               } @else {
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                     @for (uc of userCoupons$ | async; track uc.id) {
                        <div class="bg-white p-6 rounded-[32px] border border-slate-100 flex flex-col sm:flex-row gap-6 hover:shadow-2xl hover:shadow-slate-200/50 transition-all group relative overflow-hidden">
                           
                           <!-- Check / Status indicator -->
                           <div class="w-16 h-16 rounded-2xl flex items-center justify-center self-start shrink-0"
                             [ngClass]="uc.status === 'UTILIZADO' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'">
                              <mat-icon class="text-3xl">
                                {{ uc.status === 'UTILIZADO' ? 'verified' : 'local_activity' }}
                              </mat-icon>
                           </div>

                           <div class="flex-1 flex flex-col justify-between">
                              <div>
                                 <div class="flex items-center justify-between mb-2">
                                    <span class="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block italic"
                                       [ngClass]="uc.status === 'UTILIZADO' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'">
                                       {{ uc.status === 'UTILIZADO' ? 'Utilizado' : 'Pronto para uso' }}
                                    </span>
                                    <span class="text-xs font-black text-rose-500 bg-rose-50 px-2.5 py-1 rounded-lg">
                                       Economiza R$ {{ uc.coupon_details?.economia_reais | number:'1.2-2' }}
                                    </span>
                                 </div>
                                 
                                 <h3 class="text-lg font-black text-slate-900 leading-tight mb-1">{{ uc.coupon_details?.titulo }}</h3>
                                 <p class="text-xs font-bold text-slate-400 mb-4">{{ uc.coupon_details?.descricao }}</p>
                              </div>

                              <div class="flex items-center justify-between pt-4 border-t border-slate-50 gap-4 mt-auto">
                                 <div class="flex flex-col">
                                    <span class="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-0.5">Código do Cupom</span>
                                    <span class="font-mono font-bold text-slate-900 tracking-wider text-sm">{{ uc.codigo_gerado }}</span>
                                 </div>
                                 
                                 @if (uc.status === 'GERADO') {
                                    <button (click)="use(uc)" class="px-5 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider italic hover:bg-slate-800 transition-all">
                                       Utilizar
                                    </button>
                                 } @else {
                                    <div class="flex items-center gap-1.5 text-emerald-600 text-xs font-black uppercase tracking-widest">
                                       <mat-icon class="text-sm">check_circle</mat-icon>
                                       <span>Economizado!</span>
                                    </div>
                                 }
                              </div>
                           </div>
                        </div>
                     } @empty {
                        <div class="col-span-full py-20 bg-white rounded-[40px] border border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
                           <div class="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6 font-black italic text-3xl">!</div>
                           <h3 class="text-xl font-black text-slate-900 mb-2">Sem cupons ainda</h3>
                           <p class="text-slate-400 text-sm max-w-xs">Você ainda não possui nenhum cupom resgatado. Acesse a tela principal do clube de vantagens.</p>
                           <button routerLink="/user/dashboard" class="mt-8 px-8 py-3 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] italic">Ver Ofertas</button>
                        </div>
                     }
                  </div>
               }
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
export class UserCouponsComponent implements OnInit {
  public authService = inject(AuthService);
  private userService = inject(UserService);

  private userCouponsSubject = new BehaviorSubject<UserCoupon[]>([]);
  public userCoupons$ = this.userCouponsSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(true);
  public isLoading$ = this.isLoadingSubject.asObservable();

  public totalSavings$ = this.userService.totalSavings();

  ngOnInit() {
    this.loadMyCoupons();
  }

  loadMyCoupons() {
    this.isLoadingSubject.next(true);
    this.userService.getMyCoupons()
      .pipe(finalize(() => this.isLoadingSubject.next(false)))
      .subscribe(list => this.userCouponsSubject.next(list));
  }

  use(uc: UserCoupon) {
    this.userService.useCouponDirectly(uc.id).subscribe({
      next: (val) => {
        if (val) {
          const savings = uc.coupon_details?.economia_reais || 0;
          alert(`Cupom utilizado com sucesso! Você acabou de economizar: R$ ${savings.toFixed(2)}`);
          this.loadMyCoupons();
        }
      }
    });
  }

  logout() {
    this.authService.logout();
  }
}
