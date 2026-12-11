const SILVER_PALETTE = ['#f4f6f9', '#c5cedb', '#8b9ab2', '#5c6b82'] as const;

export function mountStaticStarfield(canvas: HTMLCanvasElement, onReady: () => void): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  const renderStatic = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < 320; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const side = 1.2 + Math.random() * 1.9;
      ctx.globalAlpha = 0.34 + Math.random() * 0.56;
      ctx.fillStyle = SILVER_PALETTE[i % SILVER_PALETTE.length];
      ctx.fillRect(x, y, side, side);
    }
    ctx.globalAlpha = 1;
  };

  renderStatic();
  window.addEventListener('resize', renderStatic, { passive: true });
  onReady();

  return () => {
    window.removeEventListener('resize', renderStatic);
  };
}
