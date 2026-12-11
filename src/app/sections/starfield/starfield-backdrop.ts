import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { StarfieldState } from '../../state/starfield.state';
import { mountStaticStarfield } from './starfield-static';

@Component({
  selector: 'app-starfield-backdrop',
  template: `
    <div #cosmosNebula class="cosmos-nebula" aria-hidden="true"></div>
    <div #starLayer class="starfield-layer" [class.is-ready]="isReady()" aria-hidden="true">
      <canvas #starCanvas class="starfield-canvas"></canvas>
    </div>
  `
})
export class StarfieldBackdrop {
  private readonly starfieldState = inject(StarfieldState);
  private readonly destroyRef = inject(DestroyRef);

  private readonly cosmosNebula = viewChild<ElementRef<HTMLElement>>('cosmosNebula');
  private readonly starLayer = viewChild<ElementRef<HTMLElement>>('starLayer');
  private readonly starCanvas = viewChild<ElementRef<HTMLCanvasElement>>('starCanvas');

  protected readonly isReady = signal(false);

  private cleanupScene: (() => void) | null = null;
  private destroyed = false;

  constructor() {
    afterNextRender(() => {
      void this.bootScene();
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.cleanupScene?.();
      this.cleanupScene = null;
    });
  }

  setScrollFade(rawProgress: number): void {
    const layer = this.starLayer()?.nativeElement;
    const nebula = this.cosmosNebula()?.nativeElement;

    if (rawProgress > 0.01) {
      const fade = Math.max(0, 1 - rawProgress * 1.15).toFixed(3);
      if (layer) layer.style.opacity = fade;
      if (nebula) nebula.style.opacity = fade;
    } else {
      if (layer) layer.style.opacity = '';
      if (nebula) nebula.style.opacity = '1';
    }
  }

  private async bootScene(): Promise<void> {
    const canvas = this.starCanvas()?.nativeElement;
    if (!canvas) return;

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile =
      typeof window.matchMedia === 'function' &&
      (window.matchMedia('(max-width: 767px)').matches ||
        window.matchMedia('(pointer: coarse)').matches);

    const markReady = (): void => {
      if (!this.destroyed) this.isReady.set(true);
    };

    if (reducedMotion || isMobile) {
      this.cleanupScene = mountStaticStarfield(canvas, markReady);
      return;
    }

    const nebula = this.cosmosNebula()?.nativeElement ?? null;
    try {
      const { mountThreeStarfield } = await import('./starfield-three');
      if (this.destroyed) return;
      this.cleanupScene = await mountThreeStarfield(canvas, nebula, this.starfieldState, markReady);
    } catch {
      if (this.destroyed) return;
      const { mountCanvas2DFallback } = await import('./starfield-fallback');
      if (this.destroyed) return;
      this.cleanupScene = mountCanvas2DFallback(canvas, nebula, this.starfieldState, markReady);
    }
  }
}
