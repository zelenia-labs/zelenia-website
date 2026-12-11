import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ProjectInquiryState {
  readonly selectedFocus = signal('');
  readonly websiteUrl = signal('');
  readonly hostname = signal('');

  readonly hasContext = computed(() => Boolean(this.selectedFocus() && this.hostname()));

  readonly contextSummary = computed(() => {
    const focus = this.selectedFocus();
    const host = this.hostname();
    return focus && host ? `${focus}: ${host}` : '';
  });

  readonly prefilledNotes = computed(() => {
    const url = this.websiteUrl();
    if (!url) return '';
    const focus = this.selectedFocus() || 'Website optimization';
    return `Focus: ${focus}\nWebsite URL: ${url}\n`;
  });

  setContext(focus: string, websiteUrl: string, hostname: string): void {
    this.selectedFocus.set(focus);
    this.websiteUrl.set(websiteUrl);
    this.hostname.set(hostname);
  }

  clearContext(): void {
    this.selectedFocus.set('');
    this.websiteUrl.set('');
    this.hostname.set('');
  }
}
