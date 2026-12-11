import { Component, input } from '@angular/core';
import { LandingContent } from '../../content/landing.model';

@Component({
  selector: 'app-leadership',
  template: `
    <section class="section-band section-offwhite" id="about" aria-labelledby="about-heading">
      <div class="container">
        <h2 class="section-heading" id="about-heading" data-reveal style="--reveal-delay: 0ms">
          {{ copy().heading }}
        </h2>

        <div class="about-grid">
          @for (member of copy().members; track member.name; let i = $index) {
            <article class="profile-col">
              <picture data-reveal [style.--reveal-delay]="80 + i * 60 + 'ms'">
                <source type="image/webp" [srcset]="member.webpSrc" />
                <img
                  class="profile-photo"
                  [src]="member.jpgSrc"
                  [alt]="member.alt"
                  width="150"
                  height="188"
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <div>
                <h3 class="profile-name" data-reveal [style.--reveal-delay]="130 + i * 60 + 'ms'">
                  {{ member.name }}
                </h3>
                <p class="profile-role" data-reveal [style.--reveal-delay]="170 + i * 60 + 'ms'">
                  {{ member.role }}
                </p>
                <p class="profile-bio" data-reveal [style.--reveal-delay]="210 + i * 60 + 'ms'">
                  {{ member.bio }}
                </p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `
})
export class Leadership {
  readonly copy = input.required<LandingContent['about']>();
}
