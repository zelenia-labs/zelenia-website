import { initScrollReveal } from './scroll-reveal';

describe('initScrollReveal', () => {
  it('adds js-reveal and marks elements visible when prefers-reduced-motion is reduce', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });

    const container = document.createElement('div');
    const item = document.createElement('p');
    item.setAttribute('data-reveal', '');
    container.appendChild(item);

    const cleanup = initScrollReveal(container);

    expect(document.documentElement.classList.contains('js-reveal')).toBe(true);
    expect(item.classList.contains('is-visible')).toBe(true);

    cleanup();
    window.matchMedia = originalMatchMedia;
  });
});
