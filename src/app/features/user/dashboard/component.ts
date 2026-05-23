import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';
import { UserService, Coupon } from '../service/user.service';
import { BehaviorSubject, finalize } from 'rxjs';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './component.html',
  styleUrls: ['./component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboardComponent implements OnInit {
  public authService = inject(AuthService);
  private userService = inject(UserService);

  private couponsSubject = new BehaviorSubject<Coupon[]>([]);
  public coupons$ = this.couponsSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(true);
  public isLoading$ = this.isLoadingSubject.asObservable();

  public totalSavings$ = this.userService.totalSavings();

  categories = ['Alimentação', 'Saúde', 'Educação', 'Lazer', 'Moda', 'Beleza'];

  tips = [
    { 
      id: 1, 
      title: 'Economize no delivery', 
      description: 'Use seus cupons favoritos em aplicativos de entrega parceiros.', 
      icon: 'local_shipping', 
      color: 'bg-emerald-500 shadow-emerald-500/30' 
    },
    { 
      id: 2, 
      title: 'Educação Continuada', 
      description: 'Descontos de até 50% em cursos de pós-graduação e idiomas.', 
      icon: 'school', 
      color: 'bg-blue-600 shadow-blue-600/30' 
    },
    { 
      id: 3, 
      title: 'Saúde em Primeiro Lugar', 
      description: 'Check-ups e exames laboratoriais com condições especiais.', 
      icon: 'medical_services', 
      color: 'bg-rose-500 shadow-rose-500/30' 
    }
  ];

  ngOnInit() {
    this.loadCoupons();
  }

  loadCoupons() {
    this.isLoadingSubject.next(true);
    this.userService.getAvailableCoupons()
      .pipe(finalize(() => this.isLoadingSubject.next(false)))
      .subscribe(coupons => this.couponsSubject.next(coupons));
  }

  claim(coupon: Coupon) {
    this.userService.claimCoupon(coupon.id).subscribe({
      next: () => {
        alert('Cupom resgatado com sucesso! Verifique em "Meus Cupons".');
      },
      error: (err) => console.error(err)
    });
  }

  logout() {
    this.authService.logout();
  }
}
