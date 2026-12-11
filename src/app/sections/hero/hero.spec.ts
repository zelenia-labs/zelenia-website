import { TestBed } from '@angular/core/testing';
import indexContent from '../../pages/index.content.md';
import { LandingContent } from '../../content/landing.model';
import { Hero } from './hero';

const copy = (indexContent as LandingContent).hero;

describe('Hero', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Hero]
    }).compileComponents();
  });

  it('renders single H1 with light speed italic emphasis and primary CTA', () => {
    const fixture = TestBed.createComponent(Hero);
    fixture.componentRef.setInput('copy', copy);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const h1 = el.querySelector('h1.hero-title');
    expect(h1).toBeTruthy();
    expect(h1?.querySelector('.hero-title-italic')?.textContent?.trim()).toBe('light speed');
    expect(el.querySelector('.btn-pill-primary')?.textContent).toContain('Improve your website');
  });
});
