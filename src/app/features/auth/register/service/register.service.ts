import { Injectable, inject } from '@angular/core';
import { AuthService, UserProfile } from '../../../../core/auth/auth.service';
import { Observable } from 'rxjs';
import { RegisterDto } from '../dto/register.dto';

@Injectable({
  providedIn: 'root'
})
export class RegisterService {
  private authService = inject(AuthService);

  register(data: RegisterDto): Observable<UserProfile> {
    return this.authService.register(data);
  }
}
