import { TestBed } from '@angular/core/testing';
import { LandingContent } from '../../content/landing.model';
import indexContent from '../../pages/index.content.md';
import { ProjectInquiryState } from '../../state/project-inquiry.state';
import { Contact } from './contact';

const copy = (indexContent as LandingContent).contact;

describe('Contact', () => {
  let inquiryState: ProjectInquiryState;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact]
    }).compileComponents();

    inquiryState = TestBed.inject(ProjectInquiryState);
    inquiryState.clearContext();
  });

  it('prepopulates notes and shows context indicator when ProjectInquiryState is set', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.componentRef.setInput('copy', copy);

    inquiryState.setContext('Make your site faster', 'https://acme.io/', 'acme.io');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const indicator = el.querySelector('.context-indicator');
    expect(indicator?.textContent).toContain('Make your site faster: acme.io');
    expect(fixture.componentInstance.model().notes).toContain('https://acme.io/');

    (el.querySelector('.context-clear') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.querySelector('.context-indicator')).toBeNull();
    expect(fixture.componentInstance.model().notes).toBe('');
  });

  it('shows validation error when submitted empty', () => {
    const fixture = TestBed.createComponent(Contact);
    fixture.componentRef.setInput('copy', copy);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('#contact-form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const status = el.querySelector('.form-status');
    expect(status?.classList.contains('form-status--error')).toBe(true);
    expect(status?.textContent).toContain('Please fill in your name, email, and project note.');
  });
});
