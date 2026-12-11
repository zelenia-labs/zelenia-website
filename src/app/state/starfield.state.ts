import { Injectable, signal } from '@angular/core';

export type StageView = 'overview' | 'paths' | 'url';
export type HoverMotion = 'idle' | 'stream' | 'orbit' | 'expand';

@Injectable({
  providedIn: 'root'
})
export class StarfieldState {
  readonly activeView = signal<StageView>('overview');

  /** High-frequency fields read inside requestAnimationFrame without triggering change detection. */
  hoverMotion: HoverMotion = 'idle';
  isHoveringStart = false;
  isHolding = false;
  pointerX = 0;
  pointerY = 0;
  targetPointerX = 0;
  targetPointerY = 0;
  scrollProgress = 0;

  setView(view: StageView): void {
    this.activeView.set(view);
    this.hoverMotion = 'idle';
  }

  reset(): void {
    this.activeView.set('overview');
    this.hoverMotion = 'idle';
    this.isHoveringStart = false;
    this.isHolding = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.targetPointerX = 0;
    this.targetPointerY = 0;
    this.scrollProgress = 0;
  }
}
