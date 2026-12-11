import { afterNextRender, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HeaderState } from '../../state/header.state';
import { smoothScrollToId } from '../../ui/motion/motion-prefs';
import { NebulaParallax } from '../../ui/motion/nebula-parallax';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, NebulaParallax],
  template: `
    <header
      class="hero-header"
      [class.is-nav-hidden]="isNavHidden()"
      [class.is-scrolled-dark]="isScrolledDark()"
      [class.is-scrolled-light]="isScrolledLight()"
    >
      <div class="container">
        <nav class="hero-nav" aria-label="Primary navigation">
          <a
            class="brand-mark"
            routerLink="/"
            fragment="top"
            (click)="scrollToSection($event, 'top')"
          >
            <span>Zelenia Studio</span>
          </a>
          <ul class="nav-links">
            <li>
              <a routerLink="/" fragment="services" (click)="scrollToSection($event, 'services')">
                What you get
              </a>
            </li>
            <li>
              <a routerLink="/" fragment="about" (click)="scrollToSection($event, 'about')">
                Who you work with
              </a>
            </li>
            <li>
              <a routerLink="/" fragment="faq" (click)="scrollToSection($event, 'faq')">FAQ</a>
            </li>
            <li>
              <a
                class="nav-cta btn-nebula"
                appNebulaParallax
                routerLink="/"
                fragment="contact"
                (click)="scrollToSection($event, 'contact')"
              >
                Work with us
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  `
})
export class SiteHeader {
  private readonly headerState = inject(HeaderState);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isNavHidden = signal(false);
  private readonly scrolledPastHero = signal(false);
  private readonly scrolledInDark = signal(false);

  protected readonly isScrolledLight = computed(
    () => !this.headerState.hasDarkHero() || this.scrolledPastHero()
  );

  protected readonly isScrolledDark = computed(
    () => this.headerState.hasDarkHero() && !this.scrolledPastHero() && this.scrolledInDark()
  );

  constructor() {
    afterNextRender(() => {
      let ticking = false;
      let lastScrollY = window.scrollY;
      let rafId = 0;

      const update = (): void => {
        ticking = false;
        const currentY = window.scrollY;
        const heroEl = document.getElementById('top');
        const heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
        const delta = currentY - lastScrollY;
        const inLightZone = currentY >= heroHeight - 72;

        this.scrolledPastHero.set(inLightZone);
        this.scrolledInDark.set(!inLightZone && currentY > 28);

        if (currentY <= 40) {
          this.isNavHidden.set(false);
        } else if (delta > 6 && currentY > 96) {
          this.isNavHidden.set(true);
        } else if (delta < -6) {
          this.isNavHidden.set(false);
        }

        lastScrollY = currentY;
      };

      const onScroll = (): void => {
        if (ticking) return;
        ticking = true;
        rafId = window.requestAnimationFrame(update);
      };

      update();
      window.addEventListener('scroll', onScroll, { passive: true });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      });
    });
  }

  protected scrollToSection(event: Event, id: string): void {
    const currentPath = this.router.url.split('#')[0] || '/';
    if (currentPath !== '/') return;
    if (smoothScrollToId(id)) {
      event.preventDefault();
    }
  }
}
