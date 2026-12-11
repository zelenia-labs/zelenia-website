import { TestBed } from '@angular/core/testing';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteFooter]
    }).compileComponents();
  });

  it('renders current year, tagline, and social links', () => {
    const fixture = TestBed.createComponent(SiteFooter);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const year = String(new Date().getFullYear());

    expect(el.textContent).toContain(year);
    expect(el.textContent).toContain('High-performance front-end & product design.');
    expect(el.querySelectorAll('.footer-links a').length).toBe(2);
  });
});
