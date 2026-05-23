import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BusinessService } from '../service/business.service';
import { BehaviorSubject, finalize } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-business-create-coupon',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, ReactiveFormsModule],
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
            <a routerLink="/business/create-coupon" class="flex items-center gap-4 px-4 py-3 bg-white text-slate-900 rounded-xl shadow-xl shadow-white/10 transition-all">
               <mat-icon>add</mat-icon>
               <span class="text-sm font-bold">Criar Oferta</span>
            </a>
            <a routerLink="/business/customers" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all">
               <mat-icon>people</mat-icon>
               <span class="text-sm font-bold">Servidores</span>
            </a>
            <a routerLink="/business/settings" class="flex items-center gap-4 px-4 py-3 text-white/50 hover:text-white hover:bg-white/10 rounded-xl transition-all">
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
            <h2 class="text-sm font-bold text-slate-900 uppercase tracking-widest">Nova Oferta</h2>
            <div class="flex items-center gap-3 pl-4 border-l border-slate-100">
               @if (authService.currentUser$ | async; as user) {
                 <div class="text-right hidden sm:block">
                   <p class="text-sm font-black text-slate-900 leading-none mb-1">{{ user.nome }}</p>
                   <p class="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Parceiro</p>
                 </div>
                 <div class="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 font-bold text-sm">
                   {{ user.nome.charAt(0) }}
                 </div>
               }
            </div>
         </header>

         <div class="p-8">
            <div class="max-w-2xl mx-auto space-y-10">
               <div>
                  <h1 class="text-3xl font-black text-slate-900 tracking-tight italic mb-2">Criar Novo Cupom</h1>
                  <p class="text-slate-500">Preencha os detalhes da sua oferta para atrair novos servidores públicos.</p>
               </div>

               <form [formGroup]="form" (ngSubmit)="onSubmit()" class="bg-white p-10 rounded-[40px] border border-slate-100 shadow-2xl shadow-slate-200/40 space-y-8">
                  <div class="space-y-6">
                     <div>
                        <label for="titulo" class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Título da Oferta <span class="text-red-500">*</span></label>
                        <input id="titulo" formControlName="titulo" type="text" placeholder="Ex: 50% de Desconto em Pizzas" class="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all text-sm font-medium">
                     </div>
                     
                     <div>
                        <label for="descricao" class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Descrição Detalhada <span class="text-red-500">*</span></label>
                        <textarea id="descricao" formControlName="descricao" rows="4" placeholder="Descreva as condições do cupom..." class="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all text-sm font-medium resize-none"></textarea>
                     </div>

                     <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                           <label for="valor_desconto" class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Valor do Desconto <span class="text-red-500">*</span></label>
                           <input id="valor_desconto" formControlName="valor_desconto" type="number" placeholder="0" class="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all text-sm font-medium">
                        </div>
                        <div>
                           <label for="tipo_desconto" class="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 ml-1">Tipo de Desconto <span class="text-red-500">*</span></label>
                           <select id="tipo_desconto" formControlName="tipo_desconto" class="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all text-sm font-medium appearance-none">
                              <option value="PERCENTUAL">Porcentagem (%)</option>
                              <option value="VALOR_FIXO">Valor Fixo (R$)</option>
                           </select>
                        </div>
                     </div>
                  </div>

                  <div class="pt-6 border-t border-slate-50 flex gap-4">
                     <button type="button" routerLink="/business/dashboard" class="flex-1 py-5 border border-slate-200 rounded-2xl text-slate-900 font-bold uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all">Cancelar</button>
                     <button type="submit" [disabled]="form.invalid || (loading$ | async)" class="flex-[2] py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] italic shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50">
                        @if (loading$ | async) {
                          <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Criando...</span>
                        } @else {
                          <span>Ativar Oferta</span>
                          <mat-icon class="text-sm">rocket_launch</mat-icon>
                        }
                     </button>
                  </div>
               </form>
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
export class BusinessCreateCouponComponent {
  public authService = inject(AuthService);
  private businessService = inject(BusinessService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  form = this.fb.group({
    titulo: ['', Validators.required],
    descricao: ['', Validators.required],
    valor_desconto: [null, [Validators.required, Validators.min(1)]],
    tipo_desconto: ['PERCENTUAL', Validators.required]
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loadingSubject.next(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.businessService.createCoupon(this.form.value as any)
      .pipe(finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          alert('Oferta criada com sucesso!');
          this.router.navigate(['/business/dashboard']);
        },
        error: (err) => console.error(err)
      });
  }

  logout() {
    this.authService.logout();
  }
}
