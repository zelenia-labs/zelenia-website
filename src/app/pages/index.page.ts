import { Component, inject } from '@angular/core';
import { RouteMeta } from '@analogjs/router';
import { LandingContent } from '../content/landing.model';
import { Contact } from '../sections/contact/contact';
import { Faq } from '../sections/faq/page-faq';
import { Hero } from '../sections/hero/hero';
import { Leadership } from '../sections/leadership/leadership';
import { Services } from '../sections/services/services';
import { HeaderState } from '../state/header.state';
import indexContent from './index.content.md';

const content = indexContent as LandingContent;

export const routeMeta: RouteMeta = {
  title: content.meta.title,
  meta: [
    {
      name: 'description',
      content: content.meta.description
    },
    {
      property: 'og:title',
      content: content.meta.ogTitle
    },
    {
      property: 'og:description',
      content: content.meta.ogDescription
    },
    {
      property: 'og:image',
      content: content.meta.ogImage
    }
  ]
};

@Component({
  selector: 'app-home',
  imports: [Hero, Services, Leadership, Faq, Contact],
  template: `
    <app-hero [copy]="copy.hero" />
    <div class="landing-sections">
      <app-services [copy]="copy.services" />
      <app-leadership [copy]="copy.about" />
      <app-faq [copy]="copy.faq" />
      <app-contact [copy]="copy.contact" />
    </div>
  `
})
export default class Home {
  private readonly headerState = inject(HeaderState);
  protected readonly copy = content;

  constructor() {
    this.headerState.hasDarkHero.set(true);
  }
}
