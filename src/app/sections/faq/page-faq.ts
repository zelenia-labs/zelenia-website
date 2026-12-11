import { Component, input } from '@angular/core';
import { LandingContent } from '../../content/landing.model';

@Component({
  selector: 'app-faq',
  template: `
    <section class="section-band section-white" id="faq" aria-labelledby="faq-heading">
      <div class="container">
        <div class="faq-layout">
          <div class="faq-sticky">
            <h2
              class="section-heading faq-heading"
              id="faq-heading"
              data-reveal
              style="--reveal-delay: 0ms"
            >
              {{ copy().heading }}
            </h2>
            <p class="faq-lead" data-reveal style="--reveal-delay: 90ms">
              {{ copy().lead }}
            </p>
          </div>

          <div class="faq-list">
            @for (item of copy().items; track item.question; let i = $index) {
              <details class="faq-item" data-reveal [style.--reveal-delay]="80 + i * 70 + 'ms'">
                <summary class="faq-question">
                  <span>{{ item.question }}</span>
                  <span class="faq-icon" aria-hidden="true">+</span>
                </summary>
                <p class="faq-answer">{{ item.answer }}</p>
              </details>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class Faq {
  readonly copy = input.required<LandingContent['faq']>();
}
