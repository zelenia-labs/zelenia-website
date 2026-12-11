/**
 * One-shot reading-level cascade scroll reveal engine.
 * Safe for SSR and prerendering; respects prefers-reduced-motion.
 */
const NOOP = (): void => undefined;

export function initScrollReveal(rootElement: HTMLElement = document.body): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return NOOP;
  }

  document.documentElement.classList.add('js-reveal');

  const targets = rootElement.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible)');
  if (targets.length === 0) return NOOP;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return NOOP;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    }
  );

  targets.forEach((el) => observer.observe(el));

  return () => observer.disconnect();
}
