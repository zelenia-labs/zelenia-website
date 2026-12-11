import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="site-footer">
      <div class="container footer-inner">
        <span
          >&copy; {{ currentYear }} Zelenia. High-performance front-end &amp; product design.</span
        >
        <div class="footer-links">
          <a
            href="https://www.linkedin.com/company/zelenia"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a href="https://github.com/zelenia-labs" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  `
})
export class SiteFooter {
  protected readonly currentYear = new Date().getFullYear();
}
