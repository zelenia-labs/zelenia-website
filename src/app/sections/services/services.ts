import { Component, input } from '@angular/core';
import { LandingContent } from '../../content/landing.model';

@Component({
  selector: 'app-services',
  template: `
    <section
      class="section-band section-white"
      id="services"
      aria-labelledby="services-heading"
      tabindex="-1"
    >
      <div class="container">
        <h2 class="section-heading" id="services-heading" data-reveal style="--reveal-delay: 0ms">
          {{ copy().heading }}
        </h2>

        <div class="services-grid split-columns">
          @for (item of copy().items; track item.title; let i = $index) {
            <article class="service-col">
              <h3 class="service-title" data-reveal [style.--reveal-delay]="80 + i * 80 + 'ms'">
                {{ item.title }}
              </h3>
              <p class="service-copy" data-reveal [style.--reveal-delay]="140 + i * 80 + 'ms'">
                {{ item.description }}
              </p>
            </article>
          }
        </div>
      </div>
    </section>
  `
})
export class Services {
  readonly copy = input.required<LandingContent['services']>();
}
