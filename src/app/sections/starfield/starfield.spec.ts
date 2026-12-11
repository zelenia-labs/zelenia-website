import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StarfieldBackdrop } from './starfield-backdrop';

describe('StarfieldBackdrop', () => {
  it('renders nebula and starfield canvas without throwing in SSR', async () => {
    await TestBed.configureTestingModule({
      imports: [StarfieldBackdrop],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }]
    }).compileComponents();

    const fixture = TestBed.createComponent(StarfieldBackdrop);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.cosmos-nebula')).toBeTruthy();
    expect(el.querySelector('.starfield-canvas')).toBeTruthy();
  });
});
