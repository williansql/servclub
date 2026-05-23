import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Router } from '@angular/router';

export type UserRole = 'CLIENT' | 'BUSINESS';

export interface UserProfile {
  id: string;
  nome: string;
  email: string;
  cpf?: string;
  cnpj?: string;
  tipo_usuario: UserRole;
  status: 'ATIVO' | 'INATIVO';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private http = inject(HttpClient);

  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(true);
  public loading$ = this.loadingSubject.asObservable();

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage() {
    if (isPlatformBrowser(this.platformId)) {
      const savedUser = localStorage.getItem('mock_user');
      if (savedUser) {
        this.currentUserSubject.next(JSON.parse(savedUser));
      }
      setTimeout(() => this.loadingSubject.next(false), 500);
    } else {
      this.loadingSubject.next(false);
    }
  }

  login(email: string, password: string, role?: UserRole): Observable<UserProfile> {
    console.log('API LOGIN: Enviando dados', { email, role });
    
    return this.http.post<UserProfile>('/api/auth/login', { email, password, role }).pipe(
      map((profile) => {
        this.persistUser(profile);
        return profile;
      })
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register(data: any): Observable<UserProfile> {
    console.log('API REGISTER: Enviando dados', data);
    
    return this.http.post<UserProfile>('/api/auth/register', data).pipe(
      map((profile) => {
        this.persistUser(profile);
        return profile;
      })
    );
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('mock_user');
    }
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  private persistUser(user: UserProfile) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('mock_user', JSON.stringify(user));
    }
    this.currentUserSubject.next(user);
  }

  isAuthenticated(): boolean {
    return !!this.currentUserSubject.value;
  }

  getUserRole(): UserRole | null {
    return this.currentUserSubject.value?.tipo_usuario || null;
  }
}
