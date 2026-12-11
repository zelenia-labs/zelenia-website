export interface CaseStudyMetric {
  readonly label: string;
  readonly value: string;
}

export interface CaseStudyFrontmatter {
  readonly slug: string;
  readonly title: string;
  readonly client: string;
  readonly summary: string;
  readonly publishedAt: string;
  readonly coverImage?: string;
  readonly tags: readonly string[];
  readonly metrics: readonly CaseStudyMetric[];
}
