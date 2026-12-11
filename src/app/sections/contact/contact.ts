import { afterNextRender, Component, effect, inject, input, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';
import { LandingContent } from '../../content/landing.model';
import { ProjectInquiryState } from '../../state/project-inquiry.state';
import { NebulaParallax } from '../../ui/motion/nebula-parallax';
import { ContactIntake } from './contact-intake';
import { ContactFormModel } from './contact.model';

@Component({
  selector: 'app-contact',
  imports: [FormField, NebulaParallax],
  template: `
    <section class="section-band section-offwhite" id="contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="contact-layout">
          <div>
            <h2
              class="section-heading contact-heading"
              id="contact-heading"
              data-reveal
              style="--reveal-delay: 0ms"
            >
              {{ copy().heading }}
            </h2>
            <p class="contact-subtext" data-reveal style="--reveal-delay: 90ms">
              {{ copy().subtext }}
            </p>

            @if (inquiryState.hasContext()) {
              <div class="context-indicator">
                <span>{{ inquiryState.contextSummary() }}</span>
                <button type="button" class="context-clear" (click)="clearContext()">Clear</button>
              </div>
            }
          </div>

          <form class="contact-form" id="contact-form" novalidate (submit)="onSubmit($event)">
            <div class="sr-only" aria-hidden="true">
              <label for="contact-company-fax">Leave this field empty</label>
              <input
                id="contact-company-fax"
                type="text"
                tabindex="-1"
                autocomplete="off"
                [formField]="contactForm.honeypot"
              />
            </div>

            <div class="field-group" data-reveal style="--reveal-delay: 100ms">
              <label class="field-label" for="contact-name">Name</label>
              <input
                class="field-input"
                id="contact-name"
                type="text"
                autocomplete="name"
                placeholder="Your full name"
                [formField]="contactForm.name"
              />
            </div>

            <div class="field-group" data-reveal style="--reveal-delay: 170ms">
              <label class="field-label" for="contact-email">Email</label>
              <input
                class="field-input"
                id="contact-email"
                type="email"
                autocomplete="email"
                placeholder="you@company.com"
                [formField]="contactForm.email"
              />
            </div>

            <div class="field-group" data-reveal style="--reveal-delay: 240ms">
              <label class="field-label" for="contact-notes">
                Website URL and brief project note
              </label>
              <textarea
                class="field-textarea"
                id="contact-notes"
                placeholder="Share your website link and what feels slow, cluttered, or ready for an upgrade."
                [formField]="contactForm.notes"
              ></textarea>
            </div>

            <button
              type="submit"
              class="btn-submit btn-nebula"
              appNebulaParallax
              data-reveal
              style="--reveal-delay: 310ms"
              [disabled]="intake.isSubmitting()"
            >
              {{ intake.isSubmitting() ? 'Sending...' : copy().submitLabel }}
            </button>

            <p
              class="form-status"
              [class.form-status--error]="isError()"
              role="status"
              aria-live="polite"
            >
              {{ statusMessage() }}
            </p>
          </form>
        </div>
      </div>
    </section>
  `
})
export class Contact {
  readonly copy = input.required<LandingContent['contact']>();

  protected readonly inquiryState = inject(ProjectInquiryState);
  protected readonly intake = inject(ContactIntake);

  protected readonly statusMessage = signal('');
  protected readonly isError = signal(false);

  private mountedAt = 0;

  readonly model = signal<ContactFormModel>({
    name: '',
    email: '',
    notes: '',
    honeypot: ''
  });

  readonly contactForm = form(this.model, (schema) => {
    required(schema.name, { message: 'Please enter your name.' });
    required(schema.email, { message: 'Please enter your email.' });
    email(schema.email, { message: 'Please enter a valid email address.' });
    required(schema.notes, { message: 'Please share your website URL or project note.' });
  });

  constructor() {
    afterNextRender(() => {
      this.mountedAt = Date.now();
    });

    effect(() => {
      const prefill = this.inquiryState.prefilledNotes();
      if (prefill) {
        this.model.update((prev) => ({ ...prev, notes: prefill }));
      }
    });
  }

  protected clearContext(): void {
    this.inquiryState.clearContext();
    this.model.update((prev) => ({ ...prev, notes: '' }));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const current = this.model();

    if (!current.name.trim() || !current.email.trim() || !current.notes.trim()) {
      this.isError.set(true);
      this.statusMessage.set('Please fill in your name, email, and project note.');
      return;
    }

    if (this.contactForm.email().errors().length > 0) {
      this.isError.set(true);
      this.statusMessage.set('Please enter a valid email address.');
      return;
    }

    void submit(this.contactForm, async () => {
      const result = await this.intake.submitInquiry({
        name: current.name.trim(),
        email: current.email.trim(),
        notes: current.notes.trim(),
        focus: this.inquiryState.selectedFocus(),
        websiteUrl: this.inquiryState.websiteUrl(),
        honeypot: current.honeypot,
        elapsedMs: this.mountedAt > 0 ? Date.now() - this.mountedAt : 3000
      });

      this.isError.set(!result.ok);
      this.statusMessage.set(result.message);

      if (result.ok) {
        this.model.set({ name: '', email: '', notes: '', honeypot: '' });
        this.inquiryState.clearContext();
      }
    });
  }
}
