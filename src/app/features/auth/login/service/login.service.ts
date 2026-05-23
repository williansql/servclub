import { Injectable, inject } from '@angular/core';
import { AuthService, UserProfile } from '../../../../core/auth/auth.service';
import { Observable } from 'rxjs';
import { LoginDto } from '../dto/login.dto';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private authService = inject(AuthService);

  login(credentials: LoginDto): Observable<UserProfile> {
    return this.authService.login(credentials.email, credentials.password || '', credentials.role);
  }
}
