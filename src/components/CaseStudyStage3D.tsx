import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { ProjectItem } from '../data/portfolio';

export type Stage3DMode = 'schematic' | 'gallery' | 'video';

interface CaseStudyStage3DProps {
  project: ProjectItem;
  mode: Stage3DMode;
  slideIndex: number;
  paused?: boolean;
  onReady?: () => void;
  onSelectSlide?: (idx: number) => void;
  onClickMedia?: () => void;
}

const WING_X: Record<Stage3DMode, number> = {
  schematic: 0,
  gallery: 11.5,
  video: 28,
};

/** High-DPI archival ivory slab texture for Schematic nodes */
function createNodeTexture(
  step: string,
  label: string,
  detail: string,
  accent: string,
): THREE.CanvasTexture | null {
  const canvas = document.createElement('canvas');
  canvas.width = 680;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#e5ddd0';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 18);

  // Step badge
  ctx.fillStyle = accent === '#e05a47' ? '#fdece9' : '#e8effd';
  ctx.beginPath();
  ctx.roundRect(36, 42, 152, 46, 23);
  ctx.fill();

  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillStyle = accent;
  ctx.textBaseline = 'middle';
  ctx.fillText(`STEP ${step}`, 60, 65);

  // Heading
  ctx.font = '700 41px Georgia, serif';
  ctx.fillStyle = '#0f1f3d';
  let titleText = label;
  while (ctx.measureText(titleText).width > 604 && titleText.length > 4) {
    titleText = titleText.slice(0, -2) + '…';
  }
  ctx.fillText(titleText, 36, 146);

  // Detail wrap
  ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#334155';
  const words = detail.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 600 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, idx) => {
    const out = idx === 2 && lines.length > 3 ? `${ln.slice(0, -2)}…` : ln;
    ctx.fillText(out, 36, 214 + idx * 38);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Smooth 3D curved pipe with an animated glowing signal bead */
function SignalTube({
  from,
  to,
  color,
  phase,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  phase: number;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);

  const { curve, geometry } = useMemo(() => {
    const mid: [number, number, number] = [
      (from[0] + to[0]) / 2,
      (from[1] + to[1]) / 2,
      Math.min(from[2], to[2]) - 0.35,
    ];
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...from),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...to),
    ]);
    return { curve: c, geometry: new THREE.TubeGeometry(c, 28, 0.032, 8, false) };
  }, [from, to]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!pulseRef.current) return;
    const t = (state.clock.getElapsedTime() * 0.42 + phase) % 1;
    const pt = curve.getPointAt(t);
    pulseRef.current.position.copy(pt);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.35}
          metalness={0.3}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh ref={pulseRef}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

/** Wing A: Panoramic staggered-depth 3D architecture schematic */
function SchematicWing({ project }: { project: ProjectItem }) {
  const steps = project.architecture.slice(0, 4);
  const count = steps.length;

  const textures = useMemo(() => {
    return steps.map((s, idx) =>
      createNodeTexture(
        s.step,
        s.label,
        s.detail,
        idx % 2 === 0 ? '#1e4ed8' : '#e05a47',
      ),
    );
  }, [project.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      textures.forEach((tex) => tex?.dispose());
    };
  }, [textures]);

  // Distinctly staggered Z planes across a panoramic gallery arc
  const placements = useMemo<
    Array<{ pos: [number, number, number]; rotY: number }>
  >(() => {
    if (count === 3) {
      return [
        { pos: [-2.85, 0.08, 0.05], rotY: 0.22 },
        { pos: [0, 0.26, 0.62], rotY: 0 },
        { pos: [2.85, -0.06, 0.05], rotY: -0.22 },
      ];
    }
    return [
      { pos: [-2.35, 0.72, 0.42], rotY: 0.16 },
      { pos: [0.35, 0.78, -0.02], rotY: -0.06 },
      { pos: [-0.35, -0.68, 0.56], rotY: 0.08 },
      { pos: [2.45, -0.62, 0.12], rotY: -0.18 },
    ];
  }, [count]);

  const w = count === 3 ? 2.38 : 2.5;
  const h = count === 3 ? 1.26 : 1.32;

  return (
    <group position={[WING_X.schematic, 0.08, 0]}>
      {/* Deep translucent architectural blueprint wall (lightweight StandardMaterial avoids Physical shader stall) */}
      <RoundedBox
        args={[7.8, 3.65, 0.09]}
        radius={0.16}
        smoothness={3}
        position={[0, 0, -0.82]}
      >
        <meshStandardMaterial
          color="#132b56"
          transparent
          opacity={0.82}
          roughness={0.3}
          metalness={0.38}
        />
      </RoundedBox>

      {/* Framing cobalt blueprint hairlines */}
      <Line
        points={[
          [-3.72, 1.66, -0.75],
          [3.72, 1.66, -0.75],
          [3.72, -1.66, -0.75],
          [-3.72, -1.66, -0.75],
          [-3.72, 1.66, -0.75],
        ]}
        color="#60a5fa"
        lineWidth={1.5}
        transparent
        opacity={0.55}
      />

      {/* Curved 3D signal pipes routed cleanly behind the slabs */}
      {placements.slice(0, -1).map((p, idx) => {
        const next = placements[idx + 1];
        return (
          <SignalTube
            key={idx}
            from={[p.pos[0], p.pos[1], -0.32]}
            to={[next.pos[0], next.pos[1], -0.32]}
            color={idx % 2 === 0 ? '#60a5fa' : '#e05a47'}
            phase={idx * 0.31}
          />
        );
      })}

      {/* Thick beveled 3D step monoliths */}
      {steps.map((step, idx) => {
        const { pos, rotY } = placements[idx];
        const tex = textures[idx];
        return (
          <group key={step.step} position={pos} rotation={[0, rotY, 0]}>
            {/* Anodized extruded chassis giving unmistakably visible 3D side thickness */}
            <RoundedBox
              args={[w + 0.12, h + 0.12, 0.2]}
              radius={0.08}
              smoothness={3}
            >
              <meshStandardMaterial
                color="#0b1730"
                roughness={0.3}
                metalness={0.58}
              />
            </RoundedBox>
            {/* Accent edge back halo */}
            <mesh position={[0, 0, -0.105]}>
              <planeGeometry args={[w + 0.22, h + 0.22]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#2563eb' : '#e05a47'}
                transparent
                opacity={0.28}
              />
            </mesh>
            {/* True-sRGB archival node face */}
            {tex && (
              <mesh key={tex.uuid} position={[0, 0, 0.105]}>
                <planeGeometry args={[w, h]} />
                <meshBasicMaterial map={tex} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/** Single large crisp exhibition wall for Gallery & Demo wings */
function ExhibitionScreen({
  imageUrl,
  position,
  rotationY,
  isFocused,
  showPlayButton = false,
  onClick,
}: {
  imageUrl: string;
  position: [number, number, number];
  rotationY: number;
  isFocused: boolean;
  showPlayButton?: boolean;
  onClick?: () => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [aspect, setAspect] = useState(2.0);
  const { gl } = useThree();
  const playGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(gl.capabilities.getMaxAnisotropy(), 8);
        tex.needsUpdate = true;
        loaded = tex;
        if (tex.image?.width && tex.image?.height) {
          setAspect(tex.image.width / tex.image.height);
        }
        setTexture(tex);
      },
      undefined,
      () => {
        if (active) setTexture(null);
      },
    );
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [imageUrl, gl]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (playGroupRef.current) {
      playGroupRef.current.position.z = 0.44 + Math.sin(t * 2.0) * 0.04;
    }
    if (haloRef.current) {
      const s = 1 + Math.sin(t * 2.0) * 0.09;
      haloRef.current.scale.set(s, s, 1);
    }
  });

  // Generous cinema-sized walls so real n8n workflow nodes are clearly legible
  const screenW = Math.min(5.95, 2.95 * aspect);
  const screenH = screenW / aspect;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      onPointerOver={() => {
        if (onClick) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* Offset frosted cobalt backing glass plate */}
      <RoundedBox
        args={[screenW + 0.44, screenH + 0.44, 0.06]}
        radius={0.12}
        smoothness={3}
        position={[0.16, -0.14, -0.34]}
      >
        <meshStandardMaterial
          color="#1e4ed8"
          transparent
          opacity={isFocused ? 0.4 : 0.18}
          roughness={0.22}
          metalness={0.3}
        />
      </RoundedBox>

      {/* Thick beveled dark anodized exhibition chassis */}
      <RoundedBox
        args={[screenW + 0.24, screenH + 0.24, 0.18]}
        radius={0.1}
        smoothness={4}
      >
        <meshStandardMaterial
          color={isFocused ? '#0e1f3d' : '#0a1428'}
          roughness={0.28}
          metalness={0.62}
        />
      </RoundedBox>

      {/* True-color crisp screenshot wall (keyed by UUID to prevent color bleed) */}
      {texture ? (
        <mesh key={`wall-${texture.uuid}`} position={[0, 0, 0.095]}>
          <planeGeometry args={[screenW, screenH]} />
          <meshBasicMaterial
            map={texture}
            toneMapped={false}
            color={isFocused ? '#ffffff' : '#94a3b8'}
          />
        </mesh>
      ) : (
        <mesh key="wall-loading" position={[0, 0, 0.095]}>
          <planeGeometry args={[screenW, screenH]} />
          <meshBasicMaterial color="#182640" />
        </mesh>
      )}

      {/* Active corner registration beacon */}
      <mesh position={[screenW / 2 - 0.12, screenH / 2 + 0.06, 0.105]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshBasicMaterial color={isFocused ? '#e05a47' : '#3b82f6'} />
      </mesh>

      {/* Floating physical 3D coral Play medallion for Demo wing */}
      {showPlayButton && (
        <group ref={playGroupRef} position={[0, 0, 0.44]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.5, 0.52, 0.12, 48]} />
            <meshStandardMaterial
              color="#e05a47"
              emissive="#e05a47"
              emissiveIntensity={0.22}
              roughness={0.26}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[0.05, 0, 0.075]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.2, 0.32, 3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.28} />
          </mesh>
          <mesh ref={haloRef} position={[0, 0, -0.02]}>
            <ringGeometry args={[0.58, 0.625, 48]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.62} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Wing B: Curved Museum Exhibition Triptych — loads high-res textures on demand when Gallery opens */
function GalleryWing({
  project,
  slideIndex,
  active,
  onSelectSlide,
  onClickMedia,
}: {
  project: ProjectItem;
  slideIndex: number;
  active: boolean;
  onSelectSlide?: (idx: number) => void;
  onClickMedia?: () => void;
}) {
  const [warmed, setWarmed] = useState(active);
  useEffect(() => {
    if (active) {
      setWarmed(true);
      return;
    }
    // Skip eagerly decoding 1.7 MB of Gallery PNGs on narrow phones until Gallery tab is selected.
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const timer = window.setTimeout(() => setWarmed(true), 1200);
    return () => window.clearTimeout(timer);
  }, [active]);

  const shots = project.screenshots;
  if (shots.length === 0 || !warmed) return null;

  return (
    <group position={[WING_X.gallery, 0.08, 0]}>
      {shots.map((shot, idx) => {
        const offset = idx - slideIndex;
        const posX = offset * 6.35;
        const posZ = -Math.abs(offset) * 1.65 + (idx === slideIndex ? 0.45 : -0.15);
        const rotY = -offset * 0.34;
        const isFocused = idx === slideIndex;

        return (
          <ExhibitionScreen
            key={shot.src}
            imageUrl={shot.src}
            position={[posX, 0, posZ]}
            rotationY={rotY}
            isFocused={isFocused}
            onClick={() => {
              if (isFocused) {
                onClickMedia?.();
              } else {
                onSelectSlide?.(idx);
              }
            }}
          />
        );
      })}
    </group>
  );
}

/** Wing C: Cinema Screening Monolith for non-autoplaying demo video */
function VideoWing({
  project,
  onClickMedia,
}: {
  project: ProjectItem;
  onClickMedia?: () => void;
}) {
  if (!project.demoVideo) return null;
  const poster =
    project.demoVideo.poster ?? project.screenshots[0]?.src ?? '';

  return (
    <group position={[WING_X.video, 0.08, 0]}>
      {/* Framing architectural cinema arch behind monolith */}
      <RoundedBox
        args={[7.4, 3.85, 0.06]}
        radius={0.18}
        smoothness={3}
        position={[0, 0, -0.78]}
      >
        <meshStandardMaterial
          color="#13254a"
          transparent
          opacity={0.76}
          roughness={0.3}
          metalness={0.38}
        />
      </RoundedBox>
      <Line
        points={[
          [-3.55, 1.78, -0.72],
          [3.55, 1.78, -0.72],
          [3.55, -1.78, -0.72],
          [-3.55, -1.78, -0.72],
          [-3.55, 1.78, -0.72],
        ]}
        color="#e05a47"
        lineWidth={1.5}
        transparent
        opacity={0.55}
      />

      <ExhibitionScreen
        imageUrl={poster}
        position={[0, 0, 0.25]}
        rotationY={0}
        isFocused
        showPlayButton
        onClick={onClickMedia}
      />
    </group>
  );
}

/** Single continuous camera + dynamic studio light rig flying smoothly across all 3 wings */
function ExhibitionCameraRig({
  project,
  mode,
  slideIndex,
  touchOrbitRef,
  onReady,
  onSelectSlide,
  onClickMedia,
}: CaseStudyStage3DProps & {
  touchOrbitRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}) {
  const { camera, pointer, size } = useThree();
  const keyLightRef = useRef<THREE.PointLight>(null);
  const lookAtVec = useRef(new THREE.Vector3(0, 0, 0));
  const entry = useRef(0);
  const readyFrames = useRef(0);
  const didSignalReady = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  // Sweep camera in dramatically on open or project change
  useEffect(() => {
    entry.current = 0;
  }, [project.id]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = '';
    };
  }, []);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    entry.current = Math.min(1, entry.current + dt * 1.5);
    const introEase = 1 - Math.pow(1 - entry.current, 3);

    const wingCenterX = WING_X[mode];
    const baseZ =
      mode === 'schematic' ? 5.65 : mode === 'gallery' ? 6.15 : 6.0;
    // Dynamically pull camera back on narrower tablet & phone aspect ratios so zero slab edges clip
    const aspect = size.width / Math.max(size.height, 1);
    const aspectPullback = aspect < 1.95 ? Math.min(4.8, (1.95 - aspect) * 4.9) : 0;
    const focusZ = baseZ + aspectPullback;

    // Dramatic angled establishing sweep settling onto centered hero view
    const introX = (1 - introEase) * 2.8;
    const introY = (1 - introEase) * 1.15;
    const introZ = (1 - introEase) * 2.4;

    const px = touchOrbitRef.current.active ? touchOrbitRef.current.x : pointer.x;
    const py = touchOrbitRef.current.active ? touchOrbitRef.current.y : pointer.y;

    const targetCamX = wingCenterX + introX + px * 1.05;
    const targetCamY = 0.08 + introY + py * 0.45;
    const targetCamZ = focusZ + introZ;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, dt * 4.4);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dt * 4.4);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, dt * 4.0);

    const targetLookX = wingCenterX + px * 0.2;
    const targetLookY = 0.05 + py * 0.1;
    lookAtVec.current.x = THREE.MathUtils.lerp(lookAtVec.current.x, targetLookX, dt * 5.0);
    lookAtVec.current.y = THREE.MathUtils.lerp(lookAtVec.current.y, targetLookY, dt * 5.0);
    lookAtVec.current.z = 0;
    camera.lookAt(lookAtVec.current);

    // Sweeping cursor-tracked studio key light across active exhibition wing
    if (keyLightRef.current) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        wingCenterX + pointer.x * 4.8,
        dt * 5.0,
      );
      keyLightRef.current.position.y = THREE.MathUtils.lerp(
        keyLightRef.current.position.y,
        1.8 + pointer.y * 2.4,
        dt * 5.0,
      );
      keyLightRef.current.position.z = 4.6;
    }

    // Signal readiness only after two completed WebGL draws so fallback stays visible
    // through shader compilation and first texture upload (zero empty navy flash).
    if (!didSignalReady.current) {
      readyFrames.current += 1;
      if (readyFrames.current >= 2) {
        didSignalReady.current = true;
        onReadyRef.current?.();
      }
    }
  });

  return (
    <>
      <pointLight
        ref={keyLightRef}
        position={[0, 1.8, 4.6]}
        intensity={2.8}
        distance={16}
        color="#fff8eb"
      />

      {/* Continuous architectural gallery studio floor grid */}
      <gridHelper
        args={[88, 52, '#284a85', '#13254a']}
        position={[14, -1.9, 0]}
      />

      <SchematicWing project={project} />
      <GalleryWing
        project={project}
        slideIndex={slideIndex}
        active={mode === 'gallery'}
        onSelectSlide={onSelectSlide}
        onClickMedia={onClickMedia}
      />
      <VideoWing project={project} onClickMedia={onClickMedia} />

      {/* Zero-cost floor grounding shadow disc (replaces expensive offscreen ContactShadows pass) */}
      <mesh
        position={[WING_X[mode], -1.89, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[5.2, 32]} />
        <meshBasicMaterial color="#030712" transparent opacity={0.42} />
      </mesh>
    </>
  );
}

/**
 * Full-width 3-station WebGL architectural exhibition room inside ProjectModal.
 * Switching Schematic / Gallery / Demo flies the camera smoothly across real
 * spatially separated wings with live cursor-driven lighting and depth.
 */
export default function CaseStudyStage3D(props: CaseStudyStage3DProps) {
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const touchOrbitRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const isPhone = typeof window !== 'undefined' && window.innerWidth < 640;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  const maxDpr = isPhone ? (lowCores ? 1.35 : 1.65) : 1.5;

  const isDraggingRef = useRef(false);
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    updateTouchOrbit(e);
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || e.pointerType === 'mouse') return;
    updateTouchOrbit(e);
  };
  const updateTouchOrbit = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    touchOrbitRef.current.active = true;
    touchOrbitRef.current.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    touchOrbitRef.current.y = Math.max(-1, Math.min(1, -((e.clientY - rect.top) / rect.height - 0.5) * 2));
  };

  const resetTouchOrbit = () => {
    isDraggingRef.current = false;
    touchOrbitRef.current.active = false;
    touchOrbitRef.current.x = 0;
    touchOrbitRef.current.y = 0;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={resetTouchOrbit}
      onPointerCancel={resetTouchOrbit}
      onPointerLeave={resetTouchOrbit}
      className="relative h-[260px] w-full touch-pan-y overflow-hidden rounded-2xl border border-white/15 bg-[radial-gradient(ellipse_90%_85%_at_50%_20%,#162f5d_0%,#091224_80%)] shadow-[0_30px_90px_-24px_rgba(3,8,18,0.85)] sm:h-[380px] lg:h-[430px]"
      aria-label={`Interactive 3D exhibition stage (${props.mode}) for ${props.project.title}`}
    >
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={props.paused || !pageVisible ? 'demand' : 'always'}
        resize={{ scroll: false, offsetSize: true }}
        camera={{
          position: [2.8, 1.23, 7.55],
          fov: 42,
          near: 0.1,
          far: 80,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'default',
        }}
      >
        <ambientLight intensity={0.78} color="#f5f8ff" />
        <directionalLight position={[6, 7, 8]} intensity={1.45} color="#fff7ea" />
        <directionalLight position={[-6, 3, 4]} intensity={0.75} color="#60a5fa" />
        <ExhibitionCameraRig {...props} touchOrbitRef={touchOrbitRef} />
      </Canvas>
      <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full border border-white/15 bg-[#091224]/75 px-3 py-1 font-mono text-[9.5px] tracking-[0.14em] text-white/80 uppercase backdrop-blur-xs">
        {isPhone ? '3D Stage · Drag to orbit' : '3D Exhibition Stage · Move cursor to orbit'}
      </span>
    </div>
  );
}
