import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  PLATFORM_ID,
  Inject,
  AfterViewInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AnimationService } from '../services/animation.service';

interface ContactForm {
  nombre: string;
  correo: string;
  mensaje: string;
}

interface FormErrors {
  nombre: string;
  correo: string;
  mensaje: string;
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  isScrolled = signal(false);
  menuOpen = signal(false);
  activeSection = signal('inicio');
  sending = signal(false);
  success = signal(false);

  form: ContactForm = { nombre: '', correo: '', mensaje: '' };
  formErrors: FormErrors = { nombre: '', correo: '', mensaje: '' };

  private isBrowser: boolean;
  private scrollHandler!: () => void;
  private sectionObserver: IntersectionObserver | null = null;

  readonly navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'objetivos', label: 'Objetivos' },
    { id: 'ofertas', label: 'Ofertas' },
    { id: 'testimonios', label: 'Testimonios' },
    { id: 'contacto', label: 'Contacto' },
  ];

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private animationService: AnimationService,
    private router: Router,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.scrollHandler = () => {
      this.isScrolled.set(window.scrollY > 60);
      this.updateHeroParallax();
    };
    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    this.initSectionObserver();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.animationService.initScrollReveal();
    this.initTilt();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    window.removeEventListener('scroll', this.scrollHandler);
    this.sectionObserver?.disconnect();
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  scrollTo(sectionId: string): void {
    if (!this.isBrowser) return;
    const el = document.getElementById(sectionId);
    if (!el) return;
    const header = document.getElementById('header');
    const offset = header?.getBoundingClientRect().height ?? 70;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    this.closeMenu();
  }

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  private initSectionObserver(): void {
    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id);
          }
        });
      },
      { threshold: 0.4 },
    );
    this.navItems.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) this.sectionObserver?.observe(el);
    });
  }

  private updateHeroParallax(): void {
    const root = document.querySelector('.landing-root');
    if (!root) return;
    const blobs = root.querySelectorAll<HTMLElement>('.blob');
    const scrollY = window.scrollY;
    blobs.forEach((blob, i) => {
      blob.style.transform = `translateY(${scrollY * (i + 1) * 0.15}px)`;
    });
    const content = root.querySelector<HTMLElement>('.hero__content');
    if (content) {
      content.style.opacity = String(Math.max(0, 1 - scrollY / 500));
    }
  }

  private initTilt(): void {
    const root = document.querySelector('.landing-root');
    if (!root) return;
    const cards = root.querySelectorAll<HTMLElement>('.mission-card, .servicio-card');
    if (!window.matchMedia('(pointer: fine)').matches) return;
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  validateForm(): boolean {
    let valid = true;
    this.formErrors = { nombre: '', correo: '', mensaje: '' };
    if (!this.form.nombre.trim()) {
      this.formErrors.nombre = 'El nombre es requerido.';
      valid = false;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.form.correo.trim()) {
      this.formErrors.correo = 'El correo es requerido.';
      valid = false;
    } else if (!emailRe.test(this.form.correo)) {
      this.formErrors.correo = 'Ingresa un correo válido.';
      valid = false;
    }
    if (!this.form.mensaje.trim()) {
      this.formErrors.mensaje = 'El mensaje es requerido.';
      valid = false;
    }
    return valid;
  }

  onSubmit(): void {
    if (!this.validateForm()) return;
    this.sending.set(true);
    setTimeout(() => {
      this.sending.set(false);
      this.success.set(true);
      this.form = { nombre: '', correo: '', mensaje: '' };
      setTimeout(() => this.success.set(false), 5000);
    }, 1500);
  }
}
