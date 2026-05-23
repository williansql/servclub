import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, finalize } from 'rxjs';
import { LoginService } from './service/login.service';
import { UserProfile } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, MatIconModule, ReactiveFormsModule, CommonModule],
  templateUrl: './component.html',
  styleUrls: ['./component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  
  private loginErrorSubject = new BehaviorSubject<string | null>(null);
  public loginError$ = this.loginErrorSubject.asObservable();

  private isLoggingInSubject = new BehaviorSubject<boolean>(false);
  public isLoggingIn$ = this.isLoggingInSubject.asObservable();

  private userTypeSubject = new BehaviorSubject<'CLIENT' | 'BUSINESS'>('CLIENT');
  public userType$ = this.userTypeSubject.asObservable();

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  setUserType(type: 'CLIENT' | 'BUSINESS') {
    this.userTypeSubject.next(type);
  }

  onLogin() {
    if (this.loginForm.invalid || this.isLoggingInSubject.value) return;
    
    this.loginErrorSubject.next(null);
    this.isLoggingInSubject.next(true);
    
    const credentials = {
      email: this.loginForm.get('email')?.value ?? '',
      password: this.loginForm.get('password')?.value ?? '',
      role: this.userTypeSubject.value
    };

    this.loginService.login(credentials)
      .pipe(
        finalize(() => this.isLoggingInSubject.next(false))
      )
      .subscribe({
        next: (profile) => this.redirectByProfile(profile),
        error: (err) => {
          this.loginErrorSubject.next('Erro ao entrar. Tente novamente.');
          console.error(err);
        }
      });
  }

  private redirectByProfile(profile: UserProfile) {
    if (profile.tipo_usuario === 'BUSINESS') {
      this.router.navigate(['/business/dashboard']);
    } else {
      this.router.navigate(['/user/dashboard']);
    }
  }
}
