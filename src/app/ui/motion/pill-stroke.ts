import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';

let nextGradId = 0;

function buildTopCenterPillPath(w: number, h: number): string {
  const pad = 0.5;
  const innerH = Math.max(h - pad * 2, 2);
  const r = innerH / 2;
  const cx = w / 2;
  const rightX = Math.max(w - pad - r, cx);
  const leftX = Math.min(pad + r, cx);
  const bottomY = h - pad;

  return [
    `M ${cx} ${pad}`,
    `L ${rightX} ${pad}`,
    `A ${r} ${r} 0 0 1 ${rightX} ${bottomY}`,
    `L ${leftX} ${bottomY}`,
    `A ${r} ${r} 0 0 1 ${leftX} ${pad}`,
    `L ${cx} ${pad} Z`
  ].join(' ');
}

@Component({
  selector: 'app-pill-stroke',
  template: `
    <span class="btn-nebula-clip" aria-hidden="true">
      <span class="btn-nebula-layer"></span>
    </span>
    <svg class="btn-stroke-ring" aria-hidden="true">
      <defs>
        <linearGradient [id]="gradId" data-nebula-grad x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--btn-stroke-start)" />
          <stop offset="50%" stop-color="var(--btn-stroke-mid)" />
          <stop offset="100%" stop-color="var(--btn-stroke-end)" />
        </linearGradient>
      </defs>
      <path
        class="btn-stroke-rect"
        [attr.d]="pathD()"
        pathLength="100"
        [attr.stroke]="'url(#' + gradId + ')'"
      />
    </svg>
  `
})
export class PillStroke {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly gradId = `btn-snake-grad-${nextGradId++}`;
  protected readonly pathD = signal('');

  constructor() {
    afterNextRender(() => {
      const svg = this.host.nativeElement.querySelector('svg');
      if (!svg) return;

      const updatePath = (): void => {
        const w = svg.clientWidth;
        const h = svg.clientHeight;
        if (w > 0 && h > 0) {
          this.pathD.set(buildTopCenterPillPath(w, h));
        }
      };

      updatePath();

      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(updatePath);
        observer.observe(svg);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }
}
