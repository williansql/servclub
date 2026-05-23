import { ChangeDetectionStrategy, Component, AfterViewInit, inject, PLATFORM_ID, viewChildren, ElementRef } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { animate, stagger } from 'motion';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, MatIconModule, CommonModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Landing implements AfterViewInit {
  public authService = inject(AuthService);
  private platformId = inject(PLATFORM_ID);
  categories = ['Restaurante', 'Farmácia', 'Academia', 'Salão de Beleza', 'Supermercado', 'Loja de Roupas', 'Livraria', 'Pet Shop', 'Padaria', 'Outros'];

  heroAnimateElements = viewChildren<ElementRef>('heroAnimate');

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      const elements = this.heroAnimateElements().map(el => el.nativeElement);
      if (elements.length > 0) {
        animate(
          elements,
          { opacity: [0, 1], y: [20, 0] },
          { delay: stagger(0.1), duration: 0.8, ease: 'easeOut' }
        );
      }
    }
  }
}
