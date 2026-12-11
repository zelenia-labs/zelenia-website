# Zelenia Design System Specification

> [!IMPORTANT]
> Inherits [AGENTS.core.md](AGENTS.core.md).
> **Single Executable Source of Truth:** All concrete design tokens (colors, typography stacks, easing curves, layout widths) are defined and documented exclusively in [colors.css](file:///Users/zorphdark/dev/zelenia-website/src/styles/core/colors.css). Never duplicate hex values, font stacks, or timing literals in documentation or component stylesheets.

---

## 1. Visual Principles & Surface Architecture

- **Hybrid Editorial Polarity:** Full-viewport dark cosmos Hero transitioning into alternating light-mode editorial bands (`--bg-white` and `--bg-offwhite`), closed by a solid dark footer (`--bg-footer`).
- **Unboxed Architectural Layouts:** Zero Russian nesting doll cards or bordered card grids. Structure relies on CSS Grid alignment, generous whitespace, and `.split-columns` inset hairline dividers (`64%` height on desktop, `32%` width on mobile).
- **Square Portrait Geometry:** Team portraits render with `border-radius: 0` and `aspect-ratio: 4 / 5` (`object-fit: cover`).
- **Forbidden Patterns:**
  - Hardcoded hex color literals outside [colors.css](file:///Users/zorphdark/dev/zelenia-website/src/styles/core/colors.css).
  - Em dashes (`—` / `&mdash;`) anywhere in user-facing copy or docs.
  - Boxed cards inside cards.
  - Bracketed pseudo-robotic tags (`[ ... ]`).
  - `backdrop-filter: blur()` over `<canvas>` animations.
  - The words "boutique" or "atelier".

---

## 2. Semantic Token Roles (`src/styles/core/colors.css`)

| Category | Semantic Tokens | Intended Usage |
| :--- | :--- | :--- |
| **Surfaces** | `--bg-cosmos`, `--bg-hero`, `--bg-white`, `--bg-offwhite`, `--bg-footer`, `--bg-avatar-placeholder` | Dark cosmos canvas, alternating light editorial bands, footer frame, and image loading placeholder. |
| **Inks** | `--ink-pure-white`, `--ink-light`, `--ink-light-muted`, `--ink-light-subtle`, `--ink-obsidian`, `--ink-dark`, `--ink-dark-muted`, `--ink-dark-subtle` | WCAG AA/AAA text hierarchy across dark Hero and light editorial surfaces. |
| **Silver Accents** | `--silver-bright`, `--silver-mid`, `--silver-slate` | Primary Hero controls, starfield palette, and monochrome UI accents. |
| **Borders & States** | `--accent-indigo`, `--hairline-light`, `--border-input`, `--btn-dark-hover`, `--btn-cosmos-hover-start`, `--btn-cosmos-hover-end` | Focus rings, section hairlines, form control borders, and button hover states. |
| **Status & Footer** | `--status-success`, `--status-error-light`, `--status-error-dark`, `--footer-ink`, `--footer-link` | Accessible form validation/confirmation states and footer link contrast. |
| **Typography** | `--font-display`, `--font-sans` | Display headings (italic `400` reserved for Hero emphasis `"light speed"`) and UI/body copy. |
| **Motion & Layout** | `--ease-out-expo`, `--max-w` | Primary compositor easing curve and content container max width. |

---

## 3. Typography & Motion Rules

- **Font Swap Stability:** `font-size-adjust: from-font` is applied to body and headings alongside `&display=swap`.
- **Compositor Only:** Animate strictly `transform` and `opacity`.
- **Scroll Reveals:** One-shot reading-level cascade (`[data-reveal]` + `IntersectionObserver`).
- **Reduced Motion:** All motion and smooth scrolling respect `@media (prefers-reduced-motion: reduce)`. Mobile and reduced-motion viewports render a static 2D square-starfield without loading `three`.
- **Native Accordions:** FAQ items use native `<details>` / `<summary>` with progressive `details::details-content` transitions.
