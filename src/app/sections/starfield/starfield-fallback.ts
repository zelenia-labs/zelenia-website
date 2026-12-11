import { StageView, StarfieldState } from '../../state/starfield.state';

const CAMERA_STATES: Record<StageView, { x: number; y: number }> = {
  overview: { x: 0, y: 0 },
  paths: { x: 4.2, y: 0.2 },
  url: { x: 6.4, y: -0.2 }
};

const SILVER_PALETTE = ['#f4f6f9', '#c5cedb', '#8b9ab2', '#5c6b82'] as const;

export function mountCanvas2DFallback(
  canvas: HTMLCanvasElement,
  nebula: HTMLElement | null,
  state: StarfieldState,
  onReady: () => void
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = (): void => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const stars = Array.from({ length: 700 }, (_, i) => ({
    x: (Math.random() - 0.5) * 2.2,
    y: (Math.random() - 0.5) * 2.2,
    z: Math.random(),
    size: 0.65 + Math.random() * 1.15,
    color: SILVER_PALETTE[i % SILVER_PALETTE.length]
  }));

  let camX = 0;
  let camY = 0;
  let rafId = 0;
  let stopped = false;

  const frame = (): void => {
    if (stopped) return;
    rafId = window.requestAnimationFrame(frame);
    if (state.scrollProgress >= 1.04) return;

    ctx.clearRect(0, 0, width, height);
    const target = CAMERA_STATES[state.activeView()];
    const startShiftY = state.isHoveringStart ? 0.65 : 0;
    const desiredX = target.x + state.targetPointerX * 1.45;
    const desiredY = target.y + startShiftY - state.targetPointerY * 1.05;

    camX += (desiredX - camX) * 0.065;
    camY += (desiredY - camY) * 0.065;

    const cx = width * 0.5 - camX * 28;
    const cy = height * 0.48 + camY * 24;

    if (nebula) {
      nebula.style.transform = `translate3d(${(-camX * 14).toFixed(1)}px, ${(camY * 12).toFixed(1)}px, 0)`;
    }

    let zStep = 0.00035;
    if (state.isHolding) zStep = 0.0024;
    else if (state.isHoveringStart) zStep = 0.00085;
    else if (state.hoverMotion === 'stream') zStep = 0.0016;
    else if (state.hoverMotion === 'expand') zStep = 0.0009;

    for (const s of stars) {
      s.z -= zStep;
      if (state.hoverMotion === 'orbit') s.x += 0.0007;
      if (s.z <= 0.06) {
        s.z = 1;
        s.x = (Math.random() - 0.5) * 2.2;
        s.y = (Math.random() - 0.5) * 2.2;
      }
      const px = cx + (s.x / s.z) * (width * 0.42);
      const py = cy + (s.y / s.z) * (height * 0.42);
      if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

      ctx.globalAlpha = Math.min(0.85, (1 - s.z) * 0.9);
      ctx.fillStyle = s.color;
      const side = s.size * (0.85 + (1 - s.z) * 1.35);
      ctx.fillRect(px - side * 0.5, py - side * 0.5, side, side);
    }
    ctx.globalAlpha = 1;
  };

  onReady();
  rafId = window.requestAnimationFrame(frame);

  return () => {
    stopped = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
