import { TestBed } from '@angular/core/testing';
import { LandingContent } from '../../content/landing.model';
import indexContent from '../../pages/index.content.md';
import { Leadership } from './leadership';

const copy = (indexContent as LandingContent).about;

describe('Leadership', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Leadership]
    }).compileComponents();
  });

  it('renders Alejandro and Yolanda with lazy-loaded portraits', () => {
    const fixture = TestBed.createComponent(Leadership);
    fixture.componentRef.setInput('copy', copy);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Alejandro Cuba Ruiz');
    expect(el.textContent).toContain('Yolanda Santacruz');
    const imgs = el.querySelectorAll('img.profile-photo');
    expect(imgs.length).toBe(2);
    expect(imgs[0].getAttribute('loading')).toBe('lazy');
  });
});
