import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface HeroScene3DProps {
  /** Normalized scroll progress ref inside Hero [0..1] (avoids 60fps React re-renders) */
  scrollProgressRef: MutableRefObject<number>;
  name: string;
  slotLabel: string;
  caption: string;
  portraitSrc?: string;
  /** Invoked once right after the first usable WebGL frame renders. */
  onReady?: () => void;
}

/**
 * Generates a razor-sharp archival museum-print CanvasTexture matching the
 * reserved 4:5 portrait placeholder (zero fake face or stock photo).
 */
function createPortraitPlaceholderTexture(
  name: string,
  slotLabel: string,
  caption: string,
): THREE.CanvasTexture | null {
  const w = 800;
  const h = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm radial archival paper gradient
  const grad = ctx.createRadialGradient(w / 2, h * 0.28, 40, w / 2, h * 0.45, 720);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.55, '#f5efe4');
  grad.addColorStop(1, '#e6dccb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(15, 31, 61, 0.055)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= w; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Dashed inner registration frame
  ctx.save();
  ctx.strokeStyle = 'rgba(15, 31, 61, 0.16)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.strokeRect(38, 38, w - 76, h - 76);
  ctx.restore();

  // Crosshairs
  ctx.strokeStyle = 'rgba(15, 31, 61, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(38, h / 2);
  ctx.lineTo(w - 38, h / 2);
  ctx.moveTo(w / 2, 38);
  ctx.lineTo(w / 2, h - 38);
  ctx.stroke();

  // Top-left slot pill
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(15,31,61,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(68, 68, 224, 48, 24);
  ctx.fill();
  ctx.stroke();
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#0f1f3d';
  ctx.textBaseline = 'middle';
  ctx.fillText(slotLabel.toUpperCase(), 94, 92);

  // Top-right coral registration dot
  ctx.fillStyle = '#e05a47';
  ctx.beginPath();
  ctx.arc(w - 86, 92, 11, 0, Math.PI * 2);
  ctx.fill();

  // Centerpiece dashed cobalt halo ring
  const cy = h * 0.43;
  ctx.save();
  ctx.strokeStyle = 'rgba(30, 78, 216, 0.36)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 9]);
  ctx.beginPath();
  ctx.arc(w / 2, cy, 146, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Solid luminous monogram medallion
  ctx.save();
  ctx.shadowColor = 'rgba(15, 31, 61, 0.14)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2, cy, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(15, 31, 61, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, cy, 122, 0, Math.PI * 2);
  ctx.stroke();

  // Monogram "J."
  ctx.font = '500 128px Georgia, serif';
  ctx.fillStyle = '#0f1f3d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J', w / 2 - 14, cy + 6);
  ctx.fillStyle = '#e05a47';
  ctx.fillText('.', w / 2 + 34, cy + 6);

  // Name & label
  ctx.font = '600 46px Georgia, serif';
  ctx.fillStyle = '#0f1f3d';
  ctx.fillText(name, w / 2, cy + 206);

  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#1e4ed8';
  ctx.fillText('PORTRAIT RESERVED', w / 2, cy + 258);

  // Bottom neutral spec plate
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(15,31,61,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(82, h - 184, w - 164, 68, 16);
  ctx.fill();
  ctx.stroke();
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#475569';
  ctx.fillText('Personal photograph will be placed here', w / 2, h - 150);

  // Footer caption bar inside archival print
  ctx.textAlign = 'left';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#64748b';
  ctx.fillText(caption.toUpperCase(), 68, h - 72);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f1f3d';
  ctx.fillText('●  OPEN TO ROLES', w - 68, h - 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the mounted archival cotton-rag gallery mat texture with
 * subtle bottom-weighted caption bar (mirrors the mobile figcaption).
 */
function createGalleryMatTexture(caption: string): THREE.CanvasTexture | null {
  const matW = 2.5;
  const matH = 3.16;
  const w = 800;
  const h = Math.round((matH / matW) * w);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm archival museum rag board (#fdfbf7 -> #f4efe5)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fdfbf7');
  bg.addColorStop(1, '#f4efe5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle inner rounded corner clipping for clean archival feel inside RoundedBox
  ctx.save();
  // Faint inner mat bevel hairline aligned precisely to planeGeometry [2.32, 2.90] at y=+0.06
  const photoW = 2.32;
  const photoH = 2.9;
  const photoTopY = 0.06 + photoH / 2; // 1.51
  const ax = ((matW - photoW) / 2 / matW) * w;
  const ay = ((matH / 2 - photoTopY) / matH) * h;
  const aw = (photoW / matW) * w;
  const ah = (photoH / matH) * h;

  ctx.strokeStyle = 'rgba(15, 31, 61, 0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(ax - 1.5, ay - 1.5, aw + 3, ah + 3);
  ctx.restore();

  // Thin crisp caption tucked into the lower weighted mat strip
  const capY = Math.round(ay + ah + (h - (ay + ah)) * 0.54);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#5c6676';
  ctx.fillText(caption.toUpperCase(), ax + 4, capY);

  // Right status label with cobalt dot
  const statusText = 'OPEN TO ROLES';
  ctx.textAlign = 'right';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#0f1f3d';
  const textW = ctx.measureText(statusText).width;
  ctx.fillText(statusText, ax + aw - 4, capY);

  ctx.fillStyle = '#1e4ed8';
  ctx.beginPath();
  ctx.arc(ax + aw - 4 - textW - 14, capY, 5.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Composes a real photograph into a crisp 4:5 mounted archival print texture:
 * - Preserves exact aspect ratio & original facial identity/colors
 * - Adds subtle top-biased window-mat contact shadow & faint optical corner vignette
 * - Adds delicate inner hairline border so the print feels recessed inside the mat
 */
function createMountedPhotoTexture(img: HTMLImageElement): THREE.CanvasTexture | null {
  const w = 800;
  const h = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Draw cover-fitted to exact 4:5 without any distortion
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const targetRatio = w / h;
  const srcRatio = iw / ih;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (srcRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) / 2;
  } else if (srcRatio < targetRatio) {
    sh = iw / targetRatio;
    sy = (ih - sh) * 0.25;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

  // Subtle corner optical vignette (keeps face & blazer 100% clean)
  const vig = ctx.createRadialGradient(
    w * 0.5,
    h * 0.42,
    w * 0.36,
    w * 0.5,
    h * 0.5,
    h * 0.72,
  );
  vig.addColorStop(0, 'rgba(12, 18, 30, 0)');
  vig.addColorStop(0.72, 'rgba(12, 18, 30, 0.04)');
  vig.addColorStop(1, 'rgba(12, 18, 30, 0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Recessed window-mat contact shadow (top slightly deeper for overhead key light)
  const topSh = ctx.createLinearGradient(0, 0, 0, 34);
  topSh.addColorStop(0, 'rgba(10, 18, 34, 0.34)');
  topSh.addColorStop(0.45, 'rgba(10, 18, 34, 0.11)');
  topSh.addColorStop(1, 'rgba(10, 18, 34, 0)');
  ctx.fillStyle = topSh;
  ctx.fillRect(0, 0, w, 34);

  const leftSh = ctx.createLinearGradient(0, 0, 22, 0);
  leftSh.addColorStop(0, 'rgba(10, 18, 34, 0.22)');
  leftSh.addColorStop(1, 'rgba(10, 18, 34, 0)');
  ctx.fillStyle = leftSh;
  ctx.fillRect(0, 0, 22, h);

  const rightSh = ctx.createLinearGradient(w, 0, w - 22, 0);
  rightSh.addColorStop(0, 'rgba(10, 18, 34, 0.22)');
  rightSh.addColorStop(1, 'rgba(10, 18, 34, 0)');
  ctx.fillStyle = rightSh;
  ctx.fillRect(w - 22, 0, 22, h);

  const botSh = ctx.createLinearGradient(0, h, 0, h - 18);
  botSh.addColorStop(0, 'rgba(10, 18, 34, 0.16)');
  botSh.addColorStop(1, 'rgba(10, 18, 34, 0)');
  ctx.fillStyle = botSh;
  ctx.fillRect(0, h - 18, w, 18);

  // Fine inner hairline separating the recessed photo from the mat board
  ctx.strokeStyle = 'rgba(15, 25, 45, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Drafting folio background markings */
function createFolioTexture(): THREE.CanvasTexture | null {
  const w = 640;
  const h = 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#efe8da';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(15, 31, 61, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#64748b';
  ctx.fillText('+', 40, 56);
  ctx.textAlign = 'right';
  ctx.fillText('FOLIO · 01', w - 40, 56);
  ctx.textAlign = 'left';
  ctx.fillText('RATIO 4:5', 40, h - 42);
  ctx.textAlign = 'right';
  ctx.fillText('ARCHIVAL EDITION', w - 40, h - 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Lightweight soft radial oval shadow texture (replaces ContactShadows render-target & blur shader compile). */
function createGroundShadowTexture(): THREE.CanvasTexture | null {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.46,
  );
  grad.addColorStop(0, 'rgba(15, 31, 61, 0.28)');
  grad.addColorStop(0.45, 'rgba(15, 31, 61, 0.12)');
  grad.addColorStop(0.75, 'rgba(15, 31, 61, 0.025)');
  grad.addColorStop(1, 'rgba(15, 31, 61, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function FirstFrameSignal({ onReady }: { onReady?: () => void }) {
  const firedRef = useRef(false);
  useFrame(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    onReady?.();
  });
  return null;
}

/** Smooth cubic ease-out helper for deterministic 3D assembly choreography */
function easeOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

/** Smooth S-deceleration curve matching the editorial DOM entrance */
function easeEditorial(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 2.4) * (1 - 0.12 * t);
}

function IntegratedPortraitAssembly({
  scrollProgressRef,
  name,
  slotLabel,
  caption,
  portraitSrc,
  onReady,
}: HeroScene3DProps) {
  const assemblyRef = useRef<THREE.Group>(null);
  const monolithRef = useRef<THREE.Group>(null);
  const backSheetRef = useRef<THREE.Group>(null);
  const midGlassRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.PointLight>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const introElapsed = useRef(0);
  const { camera } = useThree();

  // Create CanvasTextures inside useEffect (not useMemo + cleanup dispose) so React 19
  // StrictMode's dev double-mount never reuses already-disposed textures.
  const [textures, setTextures] = useState<{
    portrait: THREE.CanvasTexture | null;
    mat: THREE.CanvasTexture | null;
    folio: THREE.CanvasTexture | null;
    shadow: THREE.CanvasTexture | null;
  }>({ portrait: null, mat: null, folio: null, shadow: null });
  const [mountedPhoto, setMountedPhoto] = useState<THREE.CanvasTexture | null>(null);

  // Subtle 3D architectural coordinate nodes orbiting behind the monolith
  const nodeCoords = useMemo(
    () => [
      [-2.1, 1.55, -1.55, '#1e4ed8', 0.055],
      [2.15, 1.15, -1.45, '#e05a47', 0.05],
      [-2.05, -1.35, -1.25, '#0f1f3d', 0.042],
      [2.0, -1.65, -1.1, '#1e4ed8', 0.048],
      [0.1, 2.25, -1.8, '#e05a47', 0.04],
      [-1.15, -2.05, -1.5, '#0f1f3d', 0.036],
    ] as const,
    [],
  );

  // Build supporting archival textures (placeholder only created when no real photo is set)
  useEffect(() => {
    const next = {
      portrait: portraitSrc ? null : createPortraitPlaceholderTexture(name, slotLabel, caption),
      mat: portraitSrc ? createGalleryMatTexture(caption) : null,
      folio: createFolioTexture(),
      shadow: createGroundShadowTexture(),
    };
    setTextures(next);
    return () => {
      next.portrait?.dispose();
      next.mat?.dispose();
      next.folio?.dispose();
      next.shadow?.dispose();
    };
  }, [name, slotLabel, caption, portraitSrc]);

  // Load real portrait photograph safely with StrictMode cancellation & clean disposal
  useEffect(() => {
    if (!portraitSrc) {
      setMountedPhoto(null);
      return;
    }
    let cancelled = false;
    let createdTex: THREE.CanvasTexture | null = null;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      createdTex = createMountedPhotoTexture(img);
      if (createdTex) setMountedPhoto(createdTex);
    };
    img.src = portraitSrc;
    return () => {
      cancelled = true;
      createdTex?.dispose();
      setMountedPhoto(null);
    };
  }, [portraitSrc]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    introElapsed.current = Math.min(introElapsed.current + dt, 10);
    const et = introElapsed.current;

    // Staggered real-3D assembly progress for each physical layer
    const pCamera = easeOutCubic(et / 1.5);
    const pFolio = easeEditorial((et - 0.08) / 1.15);
    const pGlass = easeEditorial((et - 0.22) / 1.15);
    const pMonolith = easeEditorial((et - 0.16) / 1.25);
    const pRings = easeOutCubic((et - 0.05) / 1.4);

    const px = pointer.current.x;
    const py = pointer.current.y;
    const sp = scrollProgressRef.current;
    const idleBob = 1;

    // Opening camera sweep from wide 3/4 orbit straight into crisp framing + scroll dolly
    const introCamX = (1 - pCamera) * 1.45;
    const introCamY = (1 - pCamera) * 0.65;
    const introCamZ = (1 - pCamera) * 2.1;

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      introCamX + px * 0.85,
      dt * 4.0,
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      introCamY - py * 0.45 + sp * 0.65,
      dt * 4.0,
    );
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      6.95 + introCamZ + sp * 1.35,
      dt * 3.8,
    );
    camera.lookAt(0, 0, 0);

    // Whole assembly responds noticeably to pointer movement + breathing 3D tilt
    if (assemblyRef.current) {
      const targetRotY =
        -0.22 + px * 0.34 + Math.sin(t * 0.5) * 0.055 * idleBob;
      const targetRotX =
        0.06 + py * 0.18 - sp * 0.16 + Math.cos(t * 0.38) * 0.025 * idleBob;
      assemblyRef.current.rotation.y = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.y,
        targetRotY,
        dt * 4.4,
      );
      assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.x,
        targetRotX,
        dt * 4.4,
      );
      assemblyRef.current.position.y = Math.sin(t * 0.85) * 0.07 * idleBob;
    }

    // Centerpiece monolith swings forward from deep Z-space and settles smoothly
    if (monolithRef.current) {
      monolithRef.current.position.z = THREE.MathUtils.lerp(-1.9, 0, pMonolith);
      monolithRef.current.position.y = THREE.MathUtils.lerp(-0.85, 0, pMonolith);
      monolithRef.current.rotation.y = THREE.MathUtils.lerp(
        -0.78,
        0,
        pMonolith,
      );
      monolithRef.current.rotation.x = THREE.MathUtils.lerp(0.28, 0, pMonolith);
      const ms = THREE.MathUtils.lerp(0.76, 1, pMonolith);
      monolithRef.current.scale.setScalar(ms);
    }

    // Background archival drafting sheet glides in from far left-depth
    if (backSheetRef.current) {
      const bx =
        THREE.MathUtils.lerp(-1.85, -0.46, pFolio) - px * 0.28;
      const by =
        THREE.MathUtils.lerp(0.9, 0.18, pFolio) + py * 0.16 - sp * 0.48;
      const bz = THREE.MathUtils.lerp(-2.75, -0.86, pFolio);
      backSheetRef.current.position.set(bx, by, bz);
      backSheetRef.current.rotation.y = THREE.MathUtils.lerp(
        0.72,
        0.1,
        pFolio,
      );
      backSheetRef.current.rotation.z =
        THREE.MathUtils.lerp(0.36, 0.11, pFolio) + px * 0.055 + sp * 0.14;
    }

    // Midground translucent cobalt acrylic plate fans out from right-depth
    if (midGlassRef.current) {
      const gx =
        THREE.MathUtils.lerp(1.65, 0.36, pGlass) + px * 0.2;
      const gy =
        THREE.MathUtils.lerp(-0.95, -0.2, pGlass) - py * 0.12 + sp * 0.3;
      const gz = THREE.MathUtils.lerp(-2.1, -0.36, pGlass);
      midGlassRef.current.position.set(gx, gy, gz);
      midGlassRef.current.rotation.y = THREE.MathUtils.lerp(
        -0.65,
        -0.06,
        pGlass,
      );
      midGlassRef.current.rotation.z =
        THREE.MathUtils.lerp(-0.32, -0.065, pGlass) - px * 0.045;
    }

    // Architectural gyroscope orbital rings slowly rotate behind the portrait slab
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.11 * idleBob + sp * 0.6;
      outerRingRef.current.rotation.x = 0.55 + py * 0.12;
      outerRingRef.current.rotation.y = -0.35 + px * 0.18;
      outerRingRef.current.scale.setScalar(THREE.MathUtils.lerp(0.55, 1, pRings));
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.16 * idleBob - sp * 0.8;
      innerRingRef.current.rotation.x = -0.45 - py * 0.1;
      innerRingRef.current.rotation.y = 0.45 + px * 0.16;
      innerRingRef.current.scale.setScalar(THREE.MathUtils.lerp(0.55, 1, pRings));
    }

    // Cursor-tracking warm key light
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        px * 4.8 + 1.2 + Math.sin(t * 0.8) * 0.8 * idleBob,
        dt * 5.0,
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        -py * 3.4 + 1.8,
        dt * 5.0,
      );
    }
  });

  return (
    <>
      <FirstFrameSignal onReady={onReady} />
      <pointLight
        ref={keyLightRef}
        position={[1.2, 1.8, 4.4]}
        intensity={3.1}
        color="#fff8ec"
        distance={16}
      />

      <group ref={assemblyRef}>
        {/* DEEP ATMOSPHERIC ARCHITECTURAL RINGS (real torus geometry framing the monolith) */}
        <mesh ref={outerRingRef} position={[0, 0, -1.35]}>
          <torusGeometry args={[2.32, 0.018, 16, 96]} />
          <meshStandardMaterial
            color="#1e4ed8"
            transparent
            opacity={0.42}
            roughness={0.25}
            metalness={0.75}
          />
        </mesh>
        <mesh ref={innerRingRef} position={[0, 0, -1.12]}>
          <torusGeometry args={[1.95, 0.012, 12, 80]} />
          <meshStandardMaterial
            color="#e05a47"
            transparent
            opacity={0.48}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>

        {/* Minimal geometric coordinate beacons for unmistakable parallax depth */}
        {nodeCoords.map(([x, y, z, color, radius], i) => (
          <mesh key={i} position={[x, y, z]}>
            <octahedronGeometry args={[radius, 0]} />
            <meshStandardMaterial
              color={color}
              roughness={0.25}
              metalness={0.65}
            />
          </mesh>
        ))}

        {/* BACKGROUND LAYER (z = -0.86): Archival drafting folio sheet */}
        <group
          ref={backSheetRef}
          position={[-0.46, 0.18, -0.86]}
          rotation={[0, 0.1, 0.11]}
        >
          <RoundedBox args={[2.86, 3.55, 0.06]} radius={0.1} smoothness={3}>
            <meshStandardMaterial
              color="#d8cfbe"
              roughness={0.85}
              metalness={0.04}
            />
          </RoundedBox>
          {textures.folio && (
            <mesh position={[0, 0, 0.032]}>
              <planeGeometry args={[2.8, 3.49]} />
              <meshBasicMaterial map={textures.folio} toneMapped={false} />
            </mesh>
          )}
        </group>

        {/* MID-BACK LAYER (z = -0.36): Translucent cobalt acrylic frame mat */}
        <group
          ref={midGlassRef}
          position={[0.36, -0.2, -0.36]}
          rotation={[0.02, -0.06, -0.065]}
        >
          <RoundedBox args={[2.82, 3.48, 0.055]} radius={0.12} smoothness={4}>
            <meshStandardMaterial
              color="#2557df"
              transparent
              opacity={0.38}
              roughness={0.14}
              metalness={0.38}
            />
          </RoundedBox>
        </group>

        {/* CENTERPIECE MONOLITH (z = 0): Beveled navy chassis + 4:5 portrait plate */}
        <group ref={monolithRef} position={[0, 0, 0]}>
          {/* Solid deep-navy extruded exhibition frame with slightly deeper physical slab */}
          <RoundedBox args={[2.72, 3.38, 0.22]} radius={0.12} smoothness={4}>
            <meshStandardMaterial
              color="#0f1f3d"
              roughness={0.26}
              metalness={0.62}
            />
          </RoundedBox>

          {/* Subtle brushed-coral metallic accent trim along the right spine */}
          <mesh position={[1.375, 0, 0]}>
            <boxGeometry args={[0.018, 2.75, 0.14]} />
            <meshStandardMaterial
              color="#e05a47"
              roughness={0.28}
              metalness={0.65}
            />
          </mesh>

          {/* Crisp archival cotton-rag inner gallery mat bevel */}
          <RoundedBox
            args={[2.56, 3.22, 0.06]}
            radius={0.08}
            smoothness={3}
            position={[0, 0, 0.095]}
          >
            <meshStandardMaterial
              color={portraitSrc ? '#f6f2ea' : '#ffffff'}
              emissive={portraitSrc ? '#f8f5ef' : '#ffffff'}
              emissiveIntensity={portraitSrc ? 0.16 : 0.24}
              roughness={0.56}
              metalness={0.02}
            />
          </RoundedBox>

          {portraitSrc ? (
            <>
              {/* Weighted archival mat face with recessed window border & subtle caption */}
              {textures.mat && (
                <mesh position={[0, 0, 0.127]}>
                  <planeGeometry args={[2.5, 3.16]} />
                  <meshBasicMaterial map={textures.mat} toneMapped={false} />
                </mesh>
              )}

              {/* Backing rim seated subtly inside the mat aperture */}
              <mesh position={[0, 0.06, 0.129]}>
                <planeGeometry args={[2.34, 2.92]} />
                <meshStandardMaterial color="#e8e1d5" roughness={0.9} metalness={0} />
              </mesh>

              {/* Mounted real 4:5 portrait photograph with contact shadow & optical vignette */}
              {mountedPhoto && (
                <mesh position={[0, 0.06, 0.132]}>
                  <planeGeometry args={[2.32, 2.9]} />
                  <meshBasicMaterial map={mountedPhoto} toneMapped={false} />
                </mesh>
              )}

              {/* Ultra-restrained museum glass lighting sheen reacting to the 3D key light */}
              <mesh position={[0, 0.06, 0.136]}>
                <planeGeometry args={[2.32, 2.9]} />
                <meshStandardMaterial
                  color="#ffffff"
                  transparent
                  opacity={0.045}
                  roughness={0.28}
                  metalness={0.2}
                  depthWrite={false}
                />
              </mesh>
            </>
          ) : (
            /* Real 4:5 placeholder plate surface (elevated cleanly ahead of mat) */
            textures.portrait && (
              <mesh position={[0, 0, 0.132]}>
                <planeGeometry args={[2.4, 3.0]} />
                <meshBasicMaterial map={textures.portrait} toneMapped={false} />
              </mesh>
            )
          )}
        </group>
      </group>

      {textures.shadow && (
        <mesh
          position={[0, -2.06, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[3.8, 2.2, 1]}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={textures.shadow}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}
    </>
  );
}

/**
 * Integrated right-hand WebGL exhibition stage for the Hero portrait.
 * Replaces the flat DOM card on WebGL-capable fine-pointer desktops so the
 * portrait, folio sheet, cobalt glass mat, and floating plaques share ONE real
 * spatial 3D camera, lighting rig, and perspective system.
 */
export default function HeroScene3D(props: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );

  // Pause continuous 60fps WebGL rendering whenever Hero scrolls off-screen, a modal opens, or the tab is backgrounded.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onModalState = (e: Event) => {
      setModalOpen(Boolean((e as CustomEvent<boolean>).detail));
    };
    const onVisibility = () => setPageVisible(!document.hidden);
    window.addEventListener('portfolio:modal-state', onModalState);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('portfolio:modal-state', onModalState);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const maxDpr =
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 1.2 : 1.5;

  return (
    <div
      ref={containerRef}
      className="relative h-[470px] w-full overflow-visible sm:h-[500px] lg:h-[520px]"
      aria-label={
        props.portraitSrc
          ? `Interactive 3D framed portrait of ${props.name}`
          : `Interactive 3D portrait showcase for ${props.name} — portrait reserved`
      }
    >
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={inView && !modalOpen && pageVisible ? 'always' : 'demand'}
        resize={{ scroll: false, offsetSize: true }}
        camera={{ position: [0, 0, 7.1], fov: 40, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'default',
        }}
      >
        <ambientLight intensity={0.9} color="#fffcf5" />
        <directionalLight
          position={[5, 6, 7]}
          intensity={1.6}
          color="#fffaf0"
        />
        <directionalLight
          position={[-5, 2, 4]}
          intensity={1.1}
          color="#60a5fa"
        />
        <IntegratedPortraitAssembly {...props} />
      </Canvas>
    </div>
  );
}
