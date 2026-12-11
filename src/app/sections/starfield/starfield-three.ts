import type { BufferGeometry, Line, LineBasicMaterial } from 'three';
import { StageView, StarfieldState } from '../../state/starfield.state';

const CAMERA_STATES: Record<
  StageView,
  { pos: { x: number; y: number; z: number }; look: { x: number; y: number; z: number } }
> = {
  overview: { pos: { x: 0, y: 0, z: 14 }, look: { x: 0, y: 0, z: 0 } },
  paths: { pos: { x: 4.2, y: 0.2, z: 12.2 }, look: { x: 1.4, y: 0, z: -2 } },
  url: { pos: { x: 6.4, y: -0.2, z: 10.6 }, look: { x: 2.2, y: -0.1, z: -2 } }
};

interface ActiveComet {
  line: Line<BufferGeometry, LineBasicMaterial>;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

function createDigitalStarTexture(
  THREE: typeof import('three')
): import('three').CanvasTexture | null {
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext('2d');
  if (!sctx) return null;

  sctx.fillStyle = 'rgba(139, 154, 178, 0.22)';
  sctx.fillRect(6, 6, 52, 52);
  sctx.fillStyle = 'rgba(197, 206, 219, 0.62)';
  sctx.fillRect(12, 12, 40, 40);
  sctx.fillStyle = 'rgba(244, 246, 249, 1)';
  sctx.fillRect(18, 18, 28, 28);
  return new THREE.CanvasTexture(spriteCanvas);
}

export async function mountThreeStarfield(
  canvas: HTMLCanvasElement,
  nebula: HTMLElement | null,
  state: StarfieldState,
  onReady: () => void
): Promise<() => void> {
  const THREE = await import('three');

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 0, 14);

  const starTexture = createDigitalStarTexture(THREE);
  const STAR_COUNT = 1800;
  const positions = new Float32Array(STAR_COUNT * 3);
  const colors = new Float32Array(STAR_COUNT * 3);
  const silverPalette = [
    new THREE.Color('#f4f6f9'),
    new THREE.Color('#c5cedb'),
    new THREE.Color('#8b9ab2'),
    new THREE.Color('#5c6b82')
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 84;
    positions[i3 + 1] = (Math.random() - 0.5) * 52;
    positions[i3 + 2] = -Math.random() * 92 - 2;

    const col = silverPalette[i % silverPalette.length];
    colors[i3] = col.r;
    colors[i3 + 1] = col.g;
    colors[i3 + 2] = col.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const starMat = new THREE.PointsMaterial({
    size: 0.16,
    map: starTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const starPoints = new THREE.Points(starGeo, starMat);
  scene.add(starPoints);

  let activeComet: ActiveComet | null = null;
  let nextCometTime = performance.now() + 2600;

  const spawnRareFilament = (now: number): void => {
    const cometGeo = new THREE.BufferGeometry();
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.22 + Math.random() * 0.14;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const startX = -vx * 52 + (Math.random() - 0.5) * 14;
    const startY = -vy * 52 + (Math.random() - 0.5) * 10;
    const startZ = -14 - Math.random() * 14;

    const tailLen = 14;
    const verts = new Float32Array([0, 0, 0, -vx * tailLen, -vy * tailLen, -0.4]);
    const cometCols = new Float32Array([0.96, 0.97, 0.98, 0.35, 0.42, 0.52]);
    cometGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    cometGeo.setAttribute('color', new THREE.BufferAttribute(cometCols, 3));

    const cometMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const line = new THREE.Line(cometGeo, cometMat);
    line.position.set(startX, startY, startZ);
    scene.add(line);

    activeComet = { line, vx, vy, life: 0, maxLife: 95 + Math.random() * 35 };
    nextCometTime = now + 3500 + Math.random() * 4500;
  };

  const onResize = (): void => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  window.addEventListener('resize', onResize, { passive: true });

  const currentLook = new THREE.Vector3(0, 0, 0);
  const desiredPos = new THREE.Vector3(0, 0, 14);
  const desiredLook = new THREE.Vector3(0, 0, 0);
  let lastTime = performance.now();
  let rafId = 0;
  let disposed = false;
  let currentZSpeed = 0.038;
  let currentXDrift = 0;
  let currentYDrift = 0;

  const animate = (now: number): void => {
    if (disposed) return;
    rafId = window.requestAnimationFrame(animate);

    const dtSec = Math.min((now - lastTime) / 1000, 0.05);
    const dtFrames = dtSec * 60;
    lastTime = now;

    if (state.scrollProgress >= 1.05) return;

    const pointerDamp = 1 - Math.exp(-4.5 * dtSec);
    state.pointerX += (state.targetPointerX - state.pointerX) * pointerDamp;
    state.pointerY += (state.targetPointerY - state.pointerY) * pointerDamp;

    const stateCfg = CAMERA_STATES[state.activeView()];
    const hoverX = state.hoverMotion === 'orbit' ? 1.4 : state.hoverMotion === 'expand' ? -1.1 : 0;
    const hoverZ = state.hoverMotion === 'expand' ? -1.6 : 0;
    const startShiftY = state.isHoveringStart ? 0.35 : 0;
    const startShiftZ = state.isHoveringStart ? -0.85 : 0;

    desiredPos.set(
      stateCfg.pos.x + hoverX + state.pointerX * 2.15,
      stateCfg.pos.y + startShiftY - state.pointerY * 1.45,
      stateCfg.pos.z + hoverZ + startShiftZ + state.scrollProgress * 3.5
    );
    desiredLook.set(
      stateCfg.look.x + state.pointerX * 0.45,
      stateCfg.look.y + (state.isHoveringStart ? 0.18 : 0) - state.pointerY * 0.3,
      stateCfg.look.z
    );

    const camDamp = 1 - Math.exp(-2.2 * dtSec);
    camera.position.lerp(desiredPos, camDamp);
    currentLook.lerp(desiredLook, camDamp);
    camera.lookAt(currentLook);

    if (nebula) {
      const nebX = (-camera.position.x * 14).toFixed(1);
      const nebY = (camera.position.y * 12).toFixed(1);
      const nebScale = (1 + (14 - camera.position.z) * 0.015).toFixed(4);
      nebula.style.transform = `translate3d(${nebX}px, ${nebY}px, 0) scale(${nebScale})`;
    }

    let targetZSpeed = 0.038;
    let targetXDrift = 0;
    let targetYDrift = 0;
    if (state.isHolding) targetZSpeed = 0.28;
    else if (state.isHoveringStart) targetZSpeed = 0.052;
    else if (state.hoverMotion === 'stream') targetZSpeed = 0.22;
    else if (state.hoverMotion === 'orbit') {
      targetZSpeed = 0.05;
      targetXDrift = 0.045;
    } else if (state.hoverMotion === 'expand') {
      targetZSpeed = 0.11;
      targetYDrift = 0.032;
    }

    const speedDamp = 1 - Math.exp(-2.4 * dtSec);
    currentZSpeed += (targetZSpeed - currentZSpeed) * speedDamp;
    currentXDrift += (targetXDrift - currentXDrift) * speedDamp;
    currentYDrift += (targetYDrift - currentYDrift) * speedDamp;

    const posAttr = starGeo.getAttribute('position') as import('three').BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < STAR_COUNT; i++) {
      const xIdx = i * 3;
      const yIdx = xIdx + 1;
      const zIdx = xIdx + 2;
      arr[zIdx] += currentZSpeed * dtFrames;
      arr[xIdx] += currentXDrift * dtFrames;
      arr[yIdx] += currentYDrift * dtFrames;
      if (arr[zIdx] > 15.5) {
        arr[zIdx] = -94;
        arr[xIdx] = (Math.random() - 0.5) * 84;
        arr[yIdx] = (Math.random() - 0.5) * 52;
      }
    }
    posAttr.needsUpdate = true;

    if (!activeComet && now >= nextCometTime) {
      spawnRareFilament(now);
    }
    if (activeComet) {
      activeComet.line.position.x += activeComet.vx * dtFrames;
      activeComet.line.position.y += activeComet.vy * dtFrames;
      activeComet.life += dtFrames;
      activeComet.line.material.opacity =
        Math.max(0, Math.sin((activeComet.life / activeComet.maxLife) * Math.PI)) * 0.48;

      if (activeComet.life >= activeComet.maxLife) {
        scene.remove(activeComet.line);
        activeComet.line.geometry.dispose();
        activeComet.line.material.dispose();
        activeComet = null;
      }
    }

    renderer.render(scene, camera);
  };

  renderer.render(scene, camera);
  window.requestAnimationFrame(onReady);
  rafId = window.requestAnimationFrame(animate);

  return () => {
    disposed = true;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    if (activeComet) {
      scene.remove(activeComet.line);
      activeComet.line.geometry.dispose();
      activeComet.line.material.dispose();
    }
    starGeo.dispose();
    starMat.dispose();
    starTexture?.dispose();
    renderer.dispose();
  };
}
