export interface ContactFormModel {
  name: string;
  email: string;
  notes: string;
  honeypot: string;
}

export interface ContactPayload {
  readonly name: string;
  readonly email: string;
  readonly notes: string;
  readonly focus: string;
  readonly websiteUrl: string;
  readonly honeypot: string;
  readonly elapsedMs: number;
}

export interface ContactSubmitResult {
  readonly ok: boolean;
  readonly message: string;
}
