import { Component, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { LandingContent } from '../../content/landing.model';
import { ProjectInquiryState } from '../../state/project-inquiry.state';
import { HoverMotion, StageView, StarfieldState } from '../../state/starfield.state';
import { prefersReducedMotion, smoothScrollToId } from '../../ui/motion/motion-prefs';
import { NebulaParallax } from '../../ui/motion/nebula-parallax';
import { PillStroke } from '../../ui/motion/pill-stroke';

@Component({
  selector: 'app-spatial-stage',
  imports: [PillStroke, NebulaParallax],
  template: `
    <div class="spatial-stage">
      <!-- View 0: Overview -->
      <div
        class="stage-view stage-overview"
        [class.is-active]="starfieldState.activeView() === 'overview'"
        [attr.aria-hidden]="starfieldState.activeView() !== 'overview'"
        [attr.inert]="starfieldState.activeView() !== 'overview' ? '' : null"
      >
        <h1 class="hero-title hero-cascade" style="--hero-delay: 0ms">
          {{ copy().titlePrefix }}<br />
          {{ copy().titleLead }}
          <span class="hero-title-italic">{{ copy().titleEmphasis }}</span>
        </h1>
        <p class="hero-subtitle hero-cascade" style="--hero-delay: 90ms">
          {{ copy().subtitle }}
        </p>

        <button
          #startBtn
          type="button"
          class="btn-pill btn-pill-primary hero-cascade"
          appNebulaParallax
          style="--hero-delay: 180ms"
          (pointerenter)="starfieldState.isHoveringStart = true"
          (pointerleave)="starfieldState.isHoveringStart = false"
          (click)="onStartFlow()"
        >
          <app-pill-stroke />
          <span>{{ copy().primaryCta }}</span>
          <span class="btn-arrow" aria-hidden="true">&rarr;</span>
        </button>
      </div>

      <!-- View 1: Single Question with 3 Interactive Paths -->
      <div
        class="stage-view stage-subview"
        [class.is-active]="starfieldState.activeView() === 'paths'"
        [class.is-passed]="starfieldState.activeView() === 'url'"
        [attr.aria-hidden]="starfieldState.activeView() !== 'paths'"
        [attr.inert]="starfieldState.activeView() !== 'paths' ? '' : null"
      >
        <button type="button" class="btn-back" (click)="switchView('overview')">
          <span aria-hidden="true">&larr;</span>
          <span>Back</span>
        </button>

        <h2 class="stage-heading">{{ copy().pathsHeading }}</h2>

        <div class="path-grid split-columns">
          @for (path of copy().paths; track path.title; let first = $first) {
            <button
              #pathBtn
              type="button"
              class="path-btn"
              [attr.data-first-path]="first ? 'true' : null"
              (pointerenter)="setHoverMotion(path.motion)"
              (pointerleave)="setHoverMotion('idle')"
              (click)="selectPath(path.title)"
            >
              <span class="path-btn-title">{{ path.title }}</span>
              <span class="path-btn-desc">{{ path.description }}</span>
            </button>
          }
        </div>
      </div>

      <!-- View 2: URL Entry -->
      <div
        class="stage-view stage-subview"
        [class.is-active]="starfieldState.activeView() === 'url'"
        [attr.aria-hidden]="starfieldState.activeView() !== 'url'"
        [attr.inert]="starfieldState.activeView() !== 'url' ? '' : null"
      >
        <button type="button" class="btn-back" (click)="switchView('paths')">
          <span aria-hidden="true">&larr;</span>
          <span>Back</span>
        </button>

        <p class="stage-selected-focus">Focus: {{ selectedFocus() }}</p>
        <h2 class="stage-heading">{{ copy().urlHeading }}</h2>

        <form novalidate (submit)="onUrlSubmit($event)">
          <div class="url-line-row">
            <input
              #urlInput
              id="stage-url-input"
              name="websiteUrl"
              class="architectural-input"
              type="text"
              inputmode="url"
              aria-label="Your website URL"
              [placeholder]="copy().urlPlaceholder"
              autocomplete="url"
              [value]="urlDraft()"
              (input)="onUrlInput($event)"
            />
            <button type="submit" class="btn-pill btn-pill-primary" appNebulaParallax>
              <app-pill-stroke />
              <span>{{ copy().urlSubmitLabel }}</span>
              <span class="btn-arrow" aria-hidden="true">&rarr;</span>
            </button>
          </div>

          <p class="stage-validation" role="status" aria-live="polite">{{ urlError() }}</p>
        </form>
      </div>
    </div>
  `
})
export class SpatialStage {
  readonly copy = input.required<LandingContent['hero']>();

  protected readonly starfieldState = inject(StarfieldState);
  private readonly inquiryState = inject(ProjectInquiryState);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  private readonly startBtn = viewChild<ElementRef<HTMLButtonElement>>('startBtn');
  private readonly urlInput = viewChild<ElementRef<HTMLInputElement>>('urlInput');

  protected readonly selectedFocus = signal('');
  protected readonly urlError = signal('');
  protected readonly urlDraft = signal('');

  private focusTimer: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.focusTimer !== null) window.clearTimeout(this.focusTimer);
    });
  }

  switchView(nextView: StageView, focus = true): void {
    if (this.starfieldState.activeView() === nextView) return;
    this.starfieldState.setView(nextView);

    if (!focus || typeof window === 'undefined') return;
    if (this.focusTimer !== null) window.clearTimeout(this.focusTimer);

    const delay = nextView === 'overview' ? 120 : 180;
    this.focusTimer = window.setTimeout(() => {
      this.focusTimer = null;
      if (nextView === 'paths') {
        const hostEl = this.hostRef.nativeElement as HTMLElement;
        const firstPath = hostEl.querySelector(
          '[data-first-path="true"]'
        ) as HTMLButtonElement | null;
        firstPath?.focus({ preventScroll: true });
      } else if (nextView === 'url') {
        this.urlInput()?.nativeElement.focus({ preventScroll: true });
      } else {
        this.startBtn()?.nativeElement.focus({ preventScroll: true });
      }
    }, delay);
  }

  protected onStartFlow(): void {
    this.starfieldState.isHoveringStart = false;
    this.switchView('paths');
  }

  protected setHoverMotion(motion: HoverMotion): void {
    this.starfieldState.hoverMotion = motion;
  }

  protected selectPath(title: string): void {
    this.selectedFocus.set(title);
    this.urlError.set('');
    this.switchView('url');
  }

  protected onUrlInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    this.urlDraft.set(inputEl?.value ?? '');
  }

  protected onUrlSubmit(event: Event): void {
    event.preventDefault();
    let raw = this.urlDraft().trim();
    if (!raw) {
      this.urlError.set('Enter your website address, e.g. yourcompany.com');
      this.urlInput()?.nativeElement.focus();
      return;
    }

    raw = raw.replace(/\s+/g, '');
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(raw)) {
      raw = `https://${raw}`;
    }

    try {
      const parsed = new URL(raw);
      if (!parsed.hostname || !parsed.hostname.includes('.')) {
        throw new Error('Invalid host');
      }

      this.urlError.set('');
      this.urlDraft.set(parsed.href);
      const focusLabel = this.selectedFocus() || 'Website optimization';
      this.inquiryState.setContext(focusLabel, parsed.href, parsed.hostname);

      const reducedMotion = prefersReducedMotion();
      smoothScrollToId('contact');

      if (this.focusTimer !== null) window.clearTimeout(this.focusTimer);
      this.focusTimer = window.setTimeout(
        () => {
          this.focusTimer = null;
          document.getElementById('contact-name')?.focus({ preventScroll: true });
        },
        reducedMotion ? 0 : 480
      );
    } catch {
      this.urlError.set('Enter a valid website address, e.g. yourcompany.com');
      this.urlInput()?.nativeElement.focus();
    }
  }
}
