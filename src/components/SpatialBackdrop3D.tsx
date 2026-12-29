import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const ROOM_YS = [0.2, -8.5, -17.5, -26.0, -35.0] as const;

function ArchitecturalJourney() {
  const { camera, size } = useThree();
  const isPortrait = size.width < size.height;
  // Pull sculptural rooms inward on narrow portrait phones so rings/slabs visibly frame content.
  const spreadX = isPortrait ? 0.38 : 1;
  const ringScale = isPortrait ? 0.78 : 1;
  const torusTubeSeg = isPortrait ? 10 : 12;
  const torusRadialSeg = isPortrait ? 44 : 64;
  const scrollTarget = useRef(0);
  const smoothScroll = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const smoothPointer = useRef({ x: 0, y: 0 });

  const roomRefs = useRef<(THREE.Group | null)[]>([]);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Share a single unit octahedron geometry and 3 color materials across all 10 corridor beacons.
  const beaconGeometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const beaconMaterials = useMemo(
    () => ({
      cobalt: new THREE.MeshStandardMaterial({
        color: '#1e4ed8',
        transparent: true,
        opacity: 0.55,
        roughness: 0.25,
        metalness: 0.7,
      }),
      coral: new THREE.MeshStandardMaterial({
        color: '#e05a47',
        transparent: true,
        opacity: 0.55,
        roughness: 0.25,
        metalness: 0.7,
      }),
      navy: new THREE.MeshStandardMaterial({
        color: '#0f1f3d',
        transparent: true,
        opacity: 0.55,
        roughness: 0.25,
        metalness: 0.7,
      }),
    }),
    [],
  );
  useEffect(
    () => () => {
      beaconGeometry.dispose();
      beaconMaterials.cobalt.dispose();
      beaconMaterials.coral.dispose();
      beaconMaterials.navy.dispose();
    },
    [beaconGeometry, beaconMaterials],
  );

  // Minimal geometric beacon coordinates lining the architectural gallery corridor
  const corridorNodes = useMemo(
    () => [
      { pos: [-5.8, 1.5, -2.5] as const, tone: 'cobalt' as const, size: 0.24 },
      { pos: [6.2, -1.2, -4.0] as const, tone: 'coral' as const, size: 0.22 },
      { pos: [-6.4, -7.8, -3.2] as const, tone: 'navy' as const, size: 0.3 },
      { pos: [6.0, -9.2, -2.8] as const, tone: 'cobalt' as const, size: 0.28 },
      { pos: [-5.6, -16.5, -3.5] as const, tone: 'coral' as const, size: 0.26 },
      { pos: [5.9, -18.0, -2.2] as const, tone: 'navy' as const, size: 0.32 },
      { pos: [-6.1, -25.2, -3.0] as const, tone: 'cobalt' as const, size: 0.26 },
      { pos: [5.5, -26.8, -3.6] as const, tone: 'coral' as const, size: 0.24 },
      { pos: [-5.9, -34.5, -2.8] as const, tone: 'navy' as const, size: 0.3 },
      { pos: [6.3, -36.0, -2.4] as const, tone: 'cobalt' as const, size: 0.28 },
    ],
    [],
  );

  useEffect(() => {
    let maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    );
    const updateMetrics = () => {
      maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollTarget.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    const onScroll = () => {
      scrollTarget.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    const canHover =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    updateMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateMetrics, { passive: true });
    window.addEventListener('load', updateMetrics, { passive: true });
    if (canHover) {
      window.addEventListener('mousemove', onMove, { passive: true });
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMetrics);
      window.removeEventListener('load', updateMetrics);
      if (canHover) {
        window.removeEventListener('mousemove', onMove);
      }
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    smoothScroll.current = THREE.MathUtils.lerp(
      smoothScroll.current,
      scrollTarget.current,
      Math.min(1, dt * (isPortrait ? 6.8 : 4.5)),
    );
    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointer.current.x,
      dt * 3.5,
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointer.current.y,
      dt * 3.5,
    );

    const sp = smoothScroll.current;
    const px = smoothPointer.current.x;
    const py = smoothPointer.current.y;

    // Camera travels smoothly downward through 5 distinct spatial rooms
    const camY = -sp * 36;
    const camX = px * (isPortrait ? 0.45 : 0.95) + Math.sin(sp * Math.PI * 2) * (isPortrait ? 0.4 : 0.65);
    const camZ = 9.2 + Math.cos(sp * Math.PI * 3) * 0.55;

    camera.position.set(camX, camY - py * 0.45, camZ);
    camera.lookAt(px * 0.35, camY - py * 0.25, -4);

    // Subtle architectural rotation + frustum culling: skip drawing rooms far outside the viewport.
    roomRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const inBand = Math.abs(ROOM_YS[idx] - camY) < 16;
      grp.visible = inBand;
      if (!inBand) return;
      grp.rotation.y = Math.sin(t * 0.16 + idx * 1.1) * 0.12 + px * 0.12;
      const mesh = ringRefs.current[idx];
      if (!mesh) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      mesh.rotation.z = t * 0.08 * dir + sp * 1.6 * dir;
      mesh.rotation.x = 0.35 + Math.sin(t * 0.22 + idx) * 0.14;
      mesh.rotation.y = Math.cos(t * 0.18 + idx * 1.3) * 0.2 + px * 0.25;
    });

    // Cull corridor beacons outside the visible camera vertical band
    for (let i = 0; i < corridorNodes.length; i++) {
      const beacon = beaconRefs.current[i];
      if (!beacon) continue;
      beacon.visible = Math.abs(corridorNodes[i].pos[1] - camY) < 16;
    }
  });

  return (
    <>
      <color attach="background" args={['#f8f5ef']} />
      <fog attach="fog" args={['#f8f5ef', 9.5, 23]} />

      <ambientLight intensity={1.1} color="#fffcf5" />
      <directionalLight position={[6, 8, 8]} intensity={1.1} color="#fffaf0" />
      <directionalLight position={[-6, -4, 4]} intensity={0.65} color="#60a5fa" />

      {/* ROOM 0 — HERO (y = 0): Sweeping cobalt drafting arc & translucent plane */}
      <group
        ref={(el) => {
          roomRefs.current[0] = el;
        }}
        position={[-4.8 * spreadX, 0.2, -5.2]}
        scale={ringScale}
      >
        <mesh
          ref={(el) => {
            ringRefs.current[0] = el;
          }}
        >
          <torusGeometry args={[3.4, 0.045, torusTubeSeg, torusRadialSeg]} />
          <meshStandardMaterial
            color="#1e4ed8"
            transparent
            opacity={0.28}
            roughness={0.35}
            metalness={0.65}
          />
        </mesh>
        <mesh position={[-1.2, -0.8, -1.6]} rotation={[0.2, 0.4, -0.22]}>
          <boxGeometry args={[2.8, 3.6, 0.08]} />
          <meshStandardMaterial
            color="#e8e0d2"
            transparent
            opacity={0.55}
            roughness={0.75}
            metalness={0.05}
          />
        </mesh>
      </group>

      {/* ROOM 1 — ABOUT (y = -8.5): Dual floating folio slabs + coral ring */}
      <group
        ref={(el) => {
          roomRefs.current[1] = el;
        }}
        position={[5.2 * spreadX, -8.5, -5.0]}
        scale={ringScale}
      >
        <mesh
          ref={(el) => {
            ringRefs.current[1] = el;
          }}
        >
          <torusGeometry args={[2.8, 0.04, torusTubeSeg, torusRadialSeg]} />
          <meshStandardMaterial
            color="#e05a47"
            transparent
            opacity={0.32}
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>
        <mesh position={[0.4, 0.3, -1.2]} rotation={[-0.18, -0.45, 0.14]}>
          <boxGeometry args={[3.2, 4.1, 0.12]} />
          <meshStandardMaterial
            color="#1e4ed8"
            transparent
            opacity={0.14}
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>
      </group>

      {/* ROOM 2 — SKILLS (y = -17.5): Precision wireframe cube matrix + navy arc */}
      <group
        ref={(el) => {
          roomRefs.current[2] = el;
        }}
        position={[-5.2 * spreadX, -17.5, -4.6]}
        scale={ringScale}
      >
        <mesh
          ref={(el) => {
            ringRefs.current[2] = el;
          }}
        >
          <torusGeometry args={[3.1, 0.042, torusTubeSeg, torusRadialSeg]} />
          <meshStandardMaterial
            color="#0f1f3d"
            transparent
            opacity={0.22}
            roughness={0.3}
            metalness={0.65}
          />
        </mesh>
        <mesh position={[0.6, -0.4, -0.8]} rotation={[0.45, 0.65, 0.18]}>
          <octahedronGeometry args={[1.95, 0]} />
          <meshStandardMaterial
            color="#1e4ed8"
            wireframe
            transparent
            opacity={0.24}
          />
        </mesh>
      </group>

      {/* ROOM 3 — EXPERIENCE (y = -26.0): Tall architectural cobalt fin & halo */}
      <group
        ref={(el) => {
          roomRefs.current[3] = el;
        }}
        position={[5.4 * spreadX, -26.0, -4.8]}
        scale={ringScale}
      >
        <mesh
          ref={(el) => {
            ringRefs.current[3] = el;
          }}
        >
          <torusGeometry args={[3.25, 0.045, torusTubeSeg, torusRadialSeg]} />
          <meshStandardMaterial
            color="#1e4ed8"
            transparent
            opacity={0.26}
            roughness={0.3}
            metalness={0.7}
          />
        </mesh>
        <mesh position={[-0.6, 0, -1.0]} rotation={[0.1, -0.5, 0.08]}>
          <boxGeometry args={[2.2, 5.2, 0.14]} />
          <meshStandardMaterial
            color="#0f1f3d"
            transparent
            opacity={0.14}
            roughness={0.3}
            metalness={0.45}
          />
        </mesh>
      </group>

      {/* ROOM 4 — PROJECTS & CONTACT (y = -35.0): Monumental dual rings */}
      <group
        ref={(el) => {
          roomRefs.current[4] = el;
        }}
        position={[-4.5 * spreadX, -35.0, -5.2]}
        scale={ringScale}
      >
        <mesh
          ref={(el) => {
            ringRefs.current[4] = el;
          }}
        >
          <torusGeometry args={[3.6, 0.05, torusTubeSeg, torusRadialSeg]} />
          <meshStandardMaterial
            color="#e05a47"
            transparent
            opacity={0.28}
            roughness={0.3}
            metalness={0.65}
          />
        </mesh>
        <mesh position={[9.2, -1.2, -1.6]} rotation={[0.5, -0.4, 0.25]}>
          <icosahedronGeometry args={[2.2, 0]} />
          <meshStandardMaterial
            color="#0f1f3d"
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* Architectural coordinate beacons lining both sides of the scroll corridor */}
      {corridorNodes.map((node, i) => (
        <mesh
          key={i}
          ref={(el) => {
            beaconRefs.current[i] = el;
          }}
          geometry={beaconGeometry}
          material={beaconMaterials[node.tone]}
          scale={node.size}
          position={[node.pos[0] * spreadX, node.pos[1], node.pos[2]]}
          rotation={[i * 0.4, i * 0.7, 0]}
        />
      ))}
    </>
  );
}

export default function SpatialBackdrop3D() {
  const [modalOpen, setModalOpen] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );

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

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  const maxDpr = isMobile ? (lowCores ? 1 : 1.15) : 1.25;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 ease-out ${
        canvasReady ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Canvas
        dpr={[1, maxDpr]}
        frameloop={modalOpen || !pageVisible ? 'demand' : 'always'}
        resize={{ scroll: false, offsetSize: true }}
        camera={{ position: [0, 0, 9.2], fov: 44, near: 0.1, far: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
        onCreated={() => setCanvasReady(true)}
      >
        <ArchitecturalJourney />
      </Canvas>
    </div>
  );
}
