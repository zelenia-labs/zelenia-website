import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild
} from '@angular/core';
import { LandingContent } from '../../content/landing.model';
import { StarfieldState } from '../../state/starfield.state';
import { StarfieldBackdrop } from '../starfield/starfield-backdrop';
import { SpatialStage } from './spatial-stage';

@Component({
  selector: 'app-hero',
  imports: [StarfieldBackdrop, SpatialStage],
  template: `
    <section #heroShell class="hero-shell" id="top" aria-label="Introduction">
      <app-starfield-backdrop #backdrop />
      <div class="hero-scrim" aria-hidden="true"></div>
      <div class="hero-main">
        <div class="container">
          <app-spatial-stage #stage [copy]="copy()" />
        </div>
      </div>
    </section>
  `
})
export class Hero {
  readonly copy = input.required<LandingContent['hero']>();

  private readonly starfieldState = inject(StarfieldState);
  private readonly destroyRef = inject(DestroyRef);

  private readonly heroShell = viewChild<ElementRef<HTMLElement>>('heroShell');
  private readonly backdrop = viewChild<StarfieldBackdrop>('backdrop');
  private readonly stage = viewChild<SpatialStage>('stage');

  constructor() {
    afterNextRender(() => {
      const shell = this.heroShell()?.nativeElement;
      if (!shell) return;

      const reducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let heroWheelLockUntil = 0;
      let touchStartY = 0;
      let scrollTicking = false;
      let scrollRafId = 0;

      const updateScrollDepth = (): void => {
        scrollTicking = false;
        const heroHeight = shell.offsetHeight || window.innerHeight;
        const raw = Math.min(Math.max(window.scrollY / Math.max(heroHeight, 1), 0), 1.35);
        this.starfieldState.scrollProgress = raw;
        if (!reducedMotion) {
          this.backdrop()?.setScrollFade(raw);
        }
      };

      const onScroll = (): void => {
        if (scrollTicking) return;
        scrollTicking = true;
        scrollRafId = window.requestAnimationFrame(updateScrollDepth);
      };

      const onWheel = (e: WheelEvent): void => {
        const now = performance.now();
        if (now < heroWheelLockUntil && window.scrollY <= 80) {
          e.preventDefault();
          if (window.scrollY > 0) window.scrollTo(0, 0);
          return;
        }
        const active = this.starfieldState.activeView();
        if (window.scrollY <= 60 && active === 'overview' && e.deltaY > 2) {
          e.preventDefault();
          if (window.scrollY > 0) window.scrollTo(0, 0);
          heroWheelLockUntil = now + 1200;
          this.stage()?.switchView('paths', false);
        } else if (window.scrollY <= 40 && active === 'paths' && e.deltaY < -4) {
          e.preventDefault();
          if (window.scrollY > 0) window.scrollTo(0, 0);
          heroWheelLockUntil = now + 1150;
          this.stage()?.switchView('overview', false);
        }
      };

      const onTouchStart = (e: TouchEvent): void => {
        touchStartY = e.touches[0]?.clientY ?? 0;
      };

      const onTouchMove = (e: TouchEvent): void => {
        const now = performance.now();
        if (now < heroWheelLockUntil && window.scrollY <= 60) {
          e.preventDefault();
          return;
        }
        const dy = touchStartY - (e.touches[0]?.clientY ?? touchStartY);
        const active = this.starfieldState.activeView();
        if (window.scrollY <= 20 && active === 'overview' && dy > 18) {
          e.preventDefault();
          if (window.scrollY > 0) window.scrollTo(0, 0);
          heroWheelLockUntil = now + 1200;
          this.stage()?.switchView('paths', false);
        } else if (window.scrollY <= 20 && active === 'paths' && dy < -18) {
          e.preventDefault();
          if (window.scrollY > 0) window.scrollTo(0, 0);
          heroWheelLockUntil = now + 1150;
          this.stage()?.switchView('overview', false);
        }
      };

      const onPointerMove = (e: PointerEvent): void => {
        this.starfieldState.targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
        this.starfieldState.targetPointerY = (e.clientY / window.innerHeight) * 2 - 1;
      };

      const onPointerDown = (e: PointerEvent): void => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input, textarea')) return;
        this.starfieldState.isHolding = true;
      };

      const onPointerUp = (): void => {
        this.starfieldState.isHolding = false;
      };

      const onKeyDown = (e: KeyboardEvent): void => {
        if (e.key !== 'Escape') return;
        const active = this.starfieldState.activeView();
        if (active === 'url') this.stage()?.switchView('paths');
        else if (active === 'paths') this.stage()?.switchView('overview');
      };

      window.addEventListener('wheel', onWheel, { passive: false });
      shell.addEventListener('touchstart', onTouchStart, { passive: true });
      shell.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      shell.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('keydown', onKeyDown);

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('wheel', onWheel);
        shell.removeEventListener('touchstart', onTouchStart);
        shell.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        shell.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('keydown', onKeyDown);
        if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
        this.starfieldState.reset();
      });
    });
  }
}
