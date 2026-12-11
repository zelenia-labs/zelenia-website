import { Directive, ElementRef, inject } from '@angular/core';
import { prefersReducedMotion } from './motion-prefs';

@Directive({
  selector: '[appNebulaParallax]',
  host: {
    '(pointermove)': 'onPointerMove($event)',
    '(pointerleave)': 'onPointerLeave()'
  }
})
export class NebulaParallax {
  private readonly host = inject(ElementRef<HTMLElement>);

  protected onPointerMove(event: PointerEvent): void {
    if (prefersReducedMotion()) return;
    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--nebula-x', `${(nx * rect.width).toFixed(1)}px`);
    el.style.setProperty('--nebula-y', `${(ny * rect.height).toFixed(1)}px`);

    const grad = el.querySelector('[data-nebula-grad]');
    if (grad) {
      grad.setAttribute(
        'gradientTransform',
        `translate(${(nx * 0.45).toFixed(3)} ${(ny * 0.45).toFixed(3)})`
      );
    }
  }

  protected onPointerLeave(): void {
    const el = this.host.nativeElement;
    el.style.setProperty('--nebula-x', '0px');
    el.style.setProperty('--nebula-y', '0px');
    const grad = el.querySelector('[data-nebula-grad]');
    grad?.removeAttribute('gradientTransform');
  }
}
