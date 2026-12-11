import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HeaderState } from '../../state/header.state';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeader],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('renders Zelenia Studio wordmark and 4 navigation links', () => {
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.brand-mark')?.textContent?.trim()).toBe('Zelenia Studio');
    expect(el.querySelectorAll('.nav-links a').length).toBe(4);
  });

  it('switches to light header mode when route has no dark hero', () => {
    const headerState = TestBed.inject(HeaderState);
    headerState.hasDarkHero.set(false);

    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    const header = (fixture.nativeElement as HTMLElement).querySelector('.hero-header');

    expect(header?.classList.contains('is-scrolled-light')).toBe(true);
    headerState.hasDarkHero.set(true);
  });
});
