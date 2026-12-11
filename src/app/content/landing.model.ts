export interface LandingMeta {
  readonly title: string;
  readonly description: string;
  readonly ogTitle: string;
  readonly ogDescription: string;
  readonly ogImage: string;
}

export interface HeroPathOption {
  readonly title: string;
  readonly description: string;
  readonly motion: 'stream' | 'orbit' | 'expand';
}

export interface ServiceItem {
  readonly title: string;
  readonly description: string;
}

export interface TeamMember {
  readonly name: string;
  readonly role: string;
  readonly bio: string;
  readonly jpgSrc: string;
  readonly webpSrc: string;
  readonly alt: string;
}

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface LandingContent {
  readonly meta: LandingMeta;
  readonly hero: {
    readonly titlePrefix: string;
    readonly titleLead: string;
    readonly titleEmphasis: string;
    readonly subtitle: string;
    readonly primaryCta: string;
    readonly pathsHeading: string;
    readonly urlHeading: string;
    readonly urlPlaceholder: string;
    readonly urlSubmitLabel: string;
    readonly paths: readonly HeroPathOption[];
  };
  readonly services: {
    readonly heading: string;
    readonly items: readonly ServiceItem[];
  };
  readonly about: {
    readonly heading: string;
    readonly members: readonly TeamMember[];
  };
  readonly faq: {
    readonly heading: string;
    readonly lead: string;
    readonly items: readonly FaqItem[];
  };
  readonly contact: {
    readonly heading: string;
    readonly subtext: string;
    readonly submitLabel: string;
  };
}
