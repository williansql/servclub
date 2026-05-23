import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';
import { BusinessService } from '../service/business.service';
import { UserCoupon } from '../../user/service/user.service';
import { BehaviorSubject, combineLatest, finalize, map } from 'rxjs';

@Component({
  selector: 'app-business-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './component.html',
  styleUrls: ['./component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessDashboardComponent implements OnInit {
  public authService = inject(AuthService);
  private businessService = inject(BusinessService);

  private userCouponsSubject = new BehaviorSubject<UserCoupon[]>([]);
  public userCoupons$ = this.userCouponsSubject.asObservable();

  private showScannerSubject = new BehaviorSubject<boolean>(false);
  public showScanner$ = this.showScannerSubject.asObservable();

  private validationStatusSubject = new BehaviorSubject<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  public validationStatus$ = this.validationStatusSubject.asObservable();

  private validationMessageSubject = new BehaviorSubject<string>('');
  public validationMessage$ = this.validationMessageSubject.asObservable();

  public totalClaims$ = this.userCoupons$.pipe(map(list => list.length));
  public validatedCount$ = this.userCoupons$.pipe(map(list => list.filter(uc => uc.status === 'UTILIZADO').length));
  public pendingCount$ = combineLatest([this.totalClaims$, this.validatedCount$]).pipe(
    map(([total, validated]) => total - validated)
  );

  ngOnInit() {
    this.loadActivities();
  }

  loadActivities() {
    this.businessService.getBusinessActivities().subscribe(list => {
      this.userCouponsSubject.next(list);
    });
  }

  toggleScanner(show: boolean) {
    this.showScannerSubject.next(show);
  }

  validate(id: string) {
    this.validationStatusSubject.next('LOADING');
    this.validationMessageSubject.next('Validando...');

    this.businessService.validateCoupon(id)
      .pipe(finalize(() => {
        // No final check here because we use status SUCCESS/ERROR
      }))
      .subscribe({
        next: () => {
          this.validationStatusSubject.next('SUCCESS');
          this.validationMessageSubject.next('Cupom validado com sucesso!');
          this.loadActivities();
          setTimeout(() => {
            this.toggleScanner(false);
            this.validationStatusSubject.next('IDLE');
          }, 2000);
        },
        error: () => {
          this.validationStatusSubject.next('ERROR');
          this.validationMessageSubject.next('Erro ao validar o cupom.');
          setTimeout(() => this.validationStatusSubject.next('IDLE'), 3000);
        }
      });
  }

  validateByCode(code: string) {
    if (!code) return;
    const list = this.userCouponsSubject.value;
    const uc = list.find(u => u.codigo_gerado === code.toUpperCase() && u.status === 'GERADO');
    
    if (uc) {
      this.validate(uc.id);
    } else {
      this.validationStatusSubject.next('ERROR');
      this.validationMessageSubject.next('Código inválido ou já utilizado.');
      setTimeout(() => this.validationStatusSubject.next('IDLE'), 3000);
    }
  }

  logout() {
    this.authService.logout();
  }
}
