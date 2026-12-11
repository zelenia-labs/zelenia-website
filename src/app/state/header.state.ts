import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HeaderState {
  /** Routes without a dark full-bleed hero set this to false for immediate light-mode contrast. */
  readonly hasDarkHero = signal(true);
}
