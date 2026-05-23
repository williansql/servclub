import { UserRole } from '../../../../core/auth/auth.service';

export interface LoginDto {
  email: string;
  password?: string;
  role?: UserRole;
}
