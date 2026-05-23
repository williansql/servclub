import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Coupon, UserCoupon } from '../../user/service/user.service';
import { AuthService } from '../../../core/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class BusinessService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  getBusinessActivities(): Observable<UserCoupon[]> {
    return this.http.get<UserCoupon[]>('/api/user-coupons');
  }

  validateCoupon(id: string): Observable<boolean> {
    console.log('API VALIDATE: Validando cupom por ID', id);
    return this.http.post<{ success: boolean }>('/api/user-coupons/' + id + '/validate', {}).pipe(
      map(res => !!res.success)
    );
  }

  createCoupon(couponData: Partial<Coupon>): Observable<Coupon> {
    console.log('API CREATE: Criando novo cupom', couponData);
    
    let activeUserId = 'usr_2';
    const sub = this.authService.currentUser$.subscribe(u => {
      if (u) activeUserId = u.id;
    });
    sub.unsubscribe();

    const dataToSend = {
      ...couponData,
      negocio_id: activeUserId
    };

    return this.http.post<Coupon>('/api/coupons', dataToSend);
  }
}
