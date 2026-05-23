import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AuthService } from '../../../core/auth/auth.service';

export interface Coupon {
  id: string;
  titulo: string;
  descricao: string;
  valor_desconto: number;
  tipo_desconto: 'PERCENTUAL' | 'VALOR_FIXO';
  negocio_id: string;
  status?: string;
  economia_reais: number; // Novidade: Indica economia real estimada em R$
}

export interface UserCoupon {
  id: string;
  usuario_id: string;
  cupom_id: string;
  codigo_gerado: string;
  status: 'GERADO' | 'UTILIZADO' | 'EXPIRADO';
  data_geracao: string;
  coupon_details?: Coupon;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private userCouponsSubject = new BehaviorSubject<UserCoupon[]>([]);
  public userCoupons$ = this.userCouponsSubject.asObservable();

  constructor() {
    this.initUserCoupons();
  }

  private initUserCoupons() {
    // Sincroniza dinamicamente os cupons do usuário com base no usuário logado
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.http.get<UserCoupon[]>(`/api/user-coupons?usuario_id=${user.id}`).subscribe({
          next: (list) => this.userCouponsSubject.next(list),
          error: (err) => console.error('Erro ao buscar cupons do servidor público', err)
        });
      } else {
        this.userCouponsSubject.next([]);
      }
    });
  }

  getAvailableCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>('/api/coupons');
  }

  claimCoupon(couponId: string): Observable<boolean> {
    let userId = 'usr_1';
    const sub = this.authService.currentUser$.subscribe(u => {
      if (u) userId = u.id;
    });
    sub.unsubscribe();

    return this.http.post<UserCoupon>('/api/user-coupons', { cupom_id: couponId, usuario_id: userId }).pipe(
      tap((newClaim) => {
        const current = this.userCouponsSubject.value;
        this.userCouponsSubject.next([newClaim, ...current]);
      }),
      map(() => true)
    );
  }

  // Permite ao usuário utilizar diretamente o cupom na interface simulada para ganho rápido de economia
  useCouponDirectly(userCouponId: string): Observable<boolean> {
    return this.http.post<{ success: boolean; userCoupon?: UserCoupon }>(`/api/user-coupons/${userCouponId}/use`, {}).pipe(
      tap((res) => {
        if (res.success && res.userCoupon) {
          const list = this.userCouponsSubject.value;
          const index = list.findIndex(c => c.id === userCouponId);
          if (index !== -1) {
            list[index] = res.userCoupon;
            this.userCouponsSubject.next([...list]);
          }
        }
      }),
      map(res => !!res.success)
    );
  }

  totalSavings(): Observable<number> {
    return this.userCoupons$.pipe(
      map(list => {
        return list
          .filter(uc => uc.status === 'UTILIZADO')
          .reduce((sum, item) => sum + (item.coupon_details?.economia_reais || 0), 0);
      })
    );
  }

  getMyCoupons(): Observable<UserCoupon[]> {
    return this.userCoupons$;
  }
}
