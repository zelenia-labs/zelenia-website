import { Injectable, signal } from '@angular/core';
import { ContactPayload, ContactSubmitResult } from './contact.model';

const MIN_HUMAN_DWELL_MS = 1800;

@Injectable({
  providedIn: 'root'
})
export class ContactIntake {
  readonly isSubmitting = signal(false);

  private getEndpoint(): string {
    const env = import.meta.env as Record<string, string | undefined>;
    return (env['VITE_CONTACT_ENDPOINT'] ?? '').trim();
  }

  async submitInquiry(payload: ContactPayload): Promise<ContactSubmitResult> {
    if (payload.honeypot.trim().length > 0 || payload.elapsedMs < MIN_HUMAN_DWELL_MS) {
      // Silently ignore likely bot submissions without exposing heuristics
      return {
        ok: true,
        message: 'Received. Alejandro & Yolanda reply directly within one business day.'
      };
    }

    const endpoint = this.getEndpoint();
    if (!endpoint) {
      return {
        ok: true,
        message:
          'Received in preview mode (configure VITE_CONTACT_ENDPOINT to send via Cloudflare Worker).'
      };
    }

    this.isSubmitting.set(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          notes: payload.notes,
          focus: payload.focus,
          websiteUrl: payload.websiteUrl,
          companyFax: payload.honeypot
        })
      });

      if (!response.ok) {
        return {
          ok: false,
          message: 'Could not send your request right now. Please try again in a moment.'
        };
      }

      return {
        ok: true,
        message: 'Received. Alejandro & Yolanda reply directly within one business day.'
      };
    } catch {
      return {
        ok: false,
        message: 'Network error while sending. Please check your connection and try again.'
      };
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
