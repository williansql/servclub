import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, Subscription, finalize } from 'rxjs';
import { RegisterService } from './service/register.service';
import { UserProfile } from '../../../core/auth/auth.service';
import { RegisterDto } from './dto/register.dto';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [MatIconModule, ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './component.html',
  styleUrls: ['./component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent implements OnInit, OnDestroy {
  private registerService = inject(RegisterService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  private userTypeSubject = new BehaviorSubject<'CLIENT' | 'BUSINESS'>('CLIENT');
  public userType$ = this.userTypeSubject.asObservable();

  private isSubmittingSubject = new BehaviorSubject<boolean>(false);
  public isSubmitting$ = this.isSubmittingSubject.asObservable();

  private subscription = new Subscription();

  categories = ['Restaurante', 'Farmácia', 'Academia', 'Salão de Beleza', 'Supermercado', 'Loja de Roupas', 'Livraria', 'Pet Shop', 'Padaria', 'Outros'];

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    tipo_usuario: ['CLIENT', Validators.required],
    telefone: ['', Validators.required],
    cidade: ['', Validators.required],
    estado: ['PI'],
    aceito_termos: [true, Validators.requiredTrue],
    
    // User specific
    nome_completo: [''],
    cpf: [''],
    data_nascimento: [''],

    // Business specific
    nome_fantasia: [''],
    cnpj: [''],
    categoria: [''],
  });

  ngOnInit() {
    this.subscription.add(
      this.route.queryParams.subscribe(params => {
        if (params['type'] === 'business') {
          this.userTypeSubject.next('BUSINESS');
        }
      })
    );

    this.subscription.add(
      this.userType$.subscribe(type => {
        this.updateValidators(type);
      })
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  setUserType(type: 'CLIENT' | 'BUSINESS') {
    this.userTypeSubject.next(type);
    if (type === 'BUSINESS') {
      this.form.get('tipo_usuario')?.setValue('BUSINESS');
    } else {
      this.form.get('tipo_usuario')?.setValue('CLIENT');
    }
  }

  private updateValidators(type: 'CLIENT' | 'BUSINESS') {
    if (type === 'CLIENT') {
      this.form.get('nome_completo')?.setValidators([Validators.required]);
      this.form.get('cpf')?.setValidators([Validators.required]);
      this.form.get('data_nascimento')?.setValidators([Validators.required]);
      this.form.get('nome_fantasia')?.clearValidators();
      this.form.get('cnpj')?.clearValidators();
      this.form.get('categoria')?.clearValidators();
    } else {
      this.form.get('nome_fantasia')?.setValidators([Validators.required]);
      this.form.get('cnpj')?.setValidators([Validators.required]);
      this.form.get('categoria')?.setValidators([Validators.required]);
      this.form.get('nome_completo')?.clearValidators();
      this.form.get('cpf')?.clearValidators();
      this.form.get('data_nascimento')?.clearValidators();
    }
    this.form.updateValueAndValidity();
  }

  onSubmit() {
    if (this.form.invalid || this.isSubmittingSubject.value) return;

    this.isSubmittingSubject.next(true);
    const val = this.form.value;
    const type = this.userTypeSubject.value;

    const registerData: RegisterDto = {
      email: val.email || '',
      password: val.password || undefined,
      nome_completo: val.nome_completo || undefined,
      nome_fantasia: val.nome_fantasia || undefined,
      cpf: val.cpf || undefined,
      cnpj: val.cnpj || undefined,
      telefone: val.telefone || undefined,
      cidade: val.cidade || undefined,
      tipo_usuario: (type === 'BUSINESS' ? 'BUSINESS' : val.tipo_usuario) || 'PUBLICO'
    };

    this.registerService.register(registerData)
      .pipe(
        finalize(() => this.isSubmittingSubject.next(false))
      )
      .subscribe({
        next: (profile) => this.redirectByProfile(profile),
        error: (err) => console.error('Error creating profile', err)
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
