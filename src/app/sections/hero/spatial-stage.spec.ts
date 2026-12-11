import { TestBed } from '@angular/core/testing';
import { LandingContent } from '../../content/landing.model';
import indexContent from '../../pages/index.content.md';
import { ProjectInquiryState } from '../../state/project-inquiry.state';
import { StarfieldState } from '../../state/starfield.state';
import { SpatialStage } from './spatial-stage';

const copy = (indexContent as LandingContent).hero;

describe('SpatialStage', () => {
  let starfieldState: StarfieldState;
  let inquiryState: ProjectInquiryState;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpatialStage]
    }).compileComponents();

    starfieldState = TestBed.inject(StarfieldState);
    inquiryState = TestBed.inject(ProjectInquiryState);
    starfieldState.reset();
    inquiryState.clearContext();
  });

  it('advances from overview -> paths -> url and normalizes partial URL', () => {
    const fixture = TestBed.createComponent(SpatialStage);
    fixture.componentRef.setInput('copy', copy);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    (el.querySelector('.btn-pill-primary') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(starfieldState.activeView()).toBe('paths');

    (el.querySelectorAll('.path-btn')[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(starfieldState.activeView()).toBe('url');

    const input = el.querySelector('#stage-url-input') as HTMLInputElement;
    input.value = 'acme.io';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(inquiryState.hasContext()).toBe(true);
    expect(inquiryState.websiteUrl()).toBe('https://acme.io/');
    expect(inquiryState.hostname()).toBe('acme.io');
  });
});
