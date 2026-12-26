import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, type StudioProject } from '../data/portfolioData';

const Group = 'group' as any;
const Mesh = 'mesh' as any;
const Points = 'points' as any;
const PlaneGeometry = 'planeGeometry' as any;
const TorusGeometry = 'torusGeometry' as any;
const BoxGeometry = 'boxGeometry' as any;
const CylinderGeometry = 'cylinderGeometry' as any;
const CircleGeometry = 'circleGeometry' as any;
const BufferGeometry = 'bufferGeometry' as any;
const BufferAttribute = 'bufferAttribute' as any;
const PointsMaterial = 'pointsMaterial' as any;
const MeshStandardMaterial = 'meshStandardMaterial' as any;
const MeshBasicMaterial = 'meshBasicMaterial' as any;
const MeshPhysicalMaterial = 'meshPhysicalMaterial' as any;
const AmbientLight = 'ambientLight' as any;
const DirectionalLight = 'directionalLight' as any;
const PointLight = 'pointLight' as any;
const Fog = 'fog' as any;
const Color = 'color' as any;

const PARTICLE_COUNT = 1600;

interface CinemaSceneProps {
  chapter: number; // 0..4
  revealProgress: number; // 0..1
  freeOrbitYaw: number; // radians
  freeOrbitPitch: number; // radians
  selectedProjectIdx: number;
  onSelectProject: (idx: number) => void;
  onInspectProject: (project: StudioProject) => void;
}

/**
 * Dramatic overhead tube-light bars inspired by the studio car reveal reference.
 */
const StudioRigLights: React.FC<{ chapter: number; isDark: boolean }> = ({ chapter, isDark }) => {
  const darkBars = ['#ffffff', '#93c5fd', '#dbeafe', '#f8fafc', '#a5f3fc'];
  const lightBars = ['#2563eb', '#1e293b', '#3b82f6', '#0f172a', '#0284c7'];
  const tint = (isDark ? darkBars : lightBars)[chapter] ?? (isDark ? '#ffffff' : '#1e293b');

  return (
    <Group position={[0, 4.1, 0]}>
      {[
        { pos: [-1.4, 0, -0.5] as [number, number, number], rot: [0, 0.35, 0] as [number, number, number], len: 6.2 },
        { pos: [1.1, 0.15, -0.2] as [number, number, number], rot: [0, -0.55, 0] as [number, number, number], len: 5.8 },
        { pos: [0, -0.05, -2.4] as [number, number, number], rot: [0, 0.12, 0] as [number, number, number], len: 7.4 },
      ].map((bar, i) => (
        <Mesh key={i} position={bar.pos} rotation={bar.rot}>
          <BoxGeometry args={[bar.len, 0.045, 0.06]} />
          <MeshBasicMaterial color={tint} transparent opacity={chapter === 1 ? 0.35 : isDark ? 0.85 : 0.45} />
        </Mesh>
      ))}
    </Group>
  );
};

/**
 * Morphing 1,600-point WebGL sculpture that transitions seamlessly across all 5 chapters:
 * 0 Reveal -> halo orbit sphere
 * 1 Origin -> precision QA dot-matrix grid
 * 2 Work   -> wide ambient carousel ring
 * 3 Craft  -> sculptural responsive wing wave (inspired by reference video 2)
 * 4 Contact -> calm open horizon disk
 */
const MorphingParticleField: React.FC<{ chapter: number; isDark: boolean }> = ({ chapter, isDark }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const shapes = useMemo(() => {
    const reveal = new Float32Array(PARTICLE_COUNT * 3);
    const origin = new Float32Array(PARTICLE_COUNT * 3);
    const work = new Float32Array(PARTICLE_COUNT * 3);
    const craft = new Float32Array(PARTICLE_COUNT * 3);
    const contact = new Float32Array(PARTICLE_COUNT * 3);

    const gridCols = 40;
    const gridRows = 40;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const u = i / PARTICLE_COUNT;

      // 0: Orbital Reveal Aura
      const phi = Math.acos(1 - 2 * ((i + 0.5) / PARTICLE_COUNT));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r0 = 2.6 + (i % 7) * 0.16;
      reveal[i3] = r0 * Math.sin(phi) * Math.cos(theta);
      reveal[i3 + 1] = r0 * Math.cos(phi) * 0.72 + 0.15;
      reveal[i3 + 2] = r0 * Math.sin(phi) * Math.sin(theta) * 0.85;

      // 1: Precision Halftone Dot-Matrix (QA / Blueprint Grid)
      const col = i % gridCols;
      const row = Math.floor(i / gridCols);
      const gx = (col / (gridCols - 1) - 0.5) * 9.5;
      const gy = (row / (gridRows - 1) - 0.5) * 5.2;
      const relief = Math.sin(gx * 0.9) * Math.cos(gy * 1.1) * 0.45;
      origin[i3] = gx;
      origin[i3 + 1] = gy + 0.3;
      origin[i3 + 2] = relief - 1.6;

      // 2: Wide 360° Carousel Ring Field
      const angle = u * Math.PI * 2 * 3;
      const rad = 5.4 + (i % 9) * 0.38;
      work[i3] = Math.cos(angle) * rad;
      work[i3 + 1] = ((i % 13) - 6) * 0.24 - 0.6;
      work[i3 + 2] = Math.sin(angle) * rad;

      // 3: Sculptural Wing / Impact Wave (inspired by video 2 "Responsiveness")
      const wt = (col / (gridCols - 1) - 0.5) * 2; // -1..1
      const wv = row / (gridRows - 1); // 0..1
      const wingSpan = wt * 4.8;
      const wingLift = Math.pow(Math.abs(wt), 1.35) * 2.15 + Math.sin(wv * Math.PI) * 0.45;
      const wingDepth = (wv - 0.5) * 3.8 * (0.45 + Math.abs(wt) * 0.6);
      craft[i3] = wingSpan;
      craft[i3 + 1] = wingLift - 0.75 + Math.sin(Math.abs(wt) * 5) * 0.18;
      craft[i3 + 2] = wingDepth;

      // 4: Calm Horizon Ring
      const ha = u * Math.PI * 2;
      const hr = 2.4 + Math.sqrt((i % 80) / 80) * 5.2;
      contact[i3] = Math.cos(ha) * hr;
      contact[i3 + 1] = Math.sin(hr * 0.7) * 0.18 - 1.15;
      contact[i3 + 2] = Math.sin(ha) * hr;
    }

    return [reveal, origin, work, craft, contact];
  }, []);

  const currentPositions = useMemo(() => new Float32Array(shapes[0]), [shapes]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const geom = pts.geometry as THREE.BufferGeometry;
    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const target = shapes[chapter] ?? shapes[0];
    const t = state.clock.elapsedTime;
    const speed = Math.min(delta * 3.6, 0.12);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      let tx = target[i3];
      let ty = target[i3 + 1];
      let tz = target[i3 + 2];

      // Subtle living motion per chapter
      if (chapter === 3) {
        ty += Math.sin(t * 1.9 + Math.abs(tx) * 0.9 + tz * 0.6) * 0.22;
      } else if (chapter === 1) {
        tz += Math.sin(t * 1.4 + tx * 0.8 + ty * 0.5) * 0.12;
      } else {
        ty += Math.sin(t * 0.9 + i * 0.04) * 0.04;
      }

      arr[i3] += (tx - arr[i3]) * speed;
      arr[i3 + 1] += (ty - arr[i3 + 1]) * speed;
      arr[i3 + 2] += (tz - arr[i3 + 2]) * speed;
    }

    posAttr.needsUpdate = true;
    pts.rotation.y += delta * (chapter === 1 ? 0.0 : chapter === 3 ? 0.08 : 0.055);
  });

  const darkColors = ['#93c5fd', '#e2e8f0', '#60a5fa', '#ffffff', '#67e8f9'];
  const lightColors = ['#2563eb', '#1e293b', '#1d4ed8', '#0f172a', '#0369a1'];
  const particleColor = (isDark ? darkColors : lightColors)[chapter] ?? (isDark ? '#93c5fd' : '#2563eb');

  return (
    <Points ref={pointsRef}>
      <BufferGeometry>
        <BufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={currentPositions}
          itemSize={3}
        />
      </BufferGeometry>
      <PointsMaterial
        color={particleColor}
        size={chapter === 3 ? 0.055 : chapter === 1 ? 0.05 : 0.042}
        transparent
        opacity={chapter === 2 ? (isDark ? 0.42 : 0.35) : isDark ? 0.78 : 0.65}
        sizeAttenuation
      />
    </Points>
  );
};

/**
 * Centerpiece 3D Portrait Medallion with shimmering Drag-to-Reveal Silk Shroud.
 */
const RevealCenterpiece: React.FC<{
  visible: boolean;
  revealProgress: number;
  chapter: number;
  isDark: boolean;
}> = ({ visible, revealProgress, chapter, isDark }) => {
  const { size } = useThree();
  const sizeWidth = size.width;
  const shroudRef = useRef<THREE.Mesh>(null);
  const medallionRef = useRef<THREE.Group>(null);
  const basePositions = useRef<Float32Array | null>(null);

  useFrame((state, delta) => {
    // Animate billowing silk shroud peeling away as revealProgress goes 0 -> 1
    if (shroudRef.current) {
      const geo = shroudRef.current.geometry as THREE.PlaneGeometry;
      const pos = geo.getAttribute('position') as THREE.BufferAttribute;
      if (!basePositions.current) {
        basePositions.current = new Float32Array(pos.array as Float32Array);
      }
      const base = basePositions.current;
      const t = state.clock.elapsedTime;
      const p = THREE.MathUtils.clamp(revealProgress, 0, 1);

      for (let i = 0; i < pos.count; i++) {
        const i3 = i * 3;
        const bx = base[i3];
        const by = base[i3 + 1];
        const billow =
          Math.sin(bx * 1.4 + t * 2.1) * Math.cos(by * 1.2 + t * 1.4) * (0.28 + p * 0.35);
        // Pull shroud sideways & upward with a sweeping cloth curve
        const lift = p * (2.8 + (bx + 2.2) * 0.45);
        pos.setXYZ(i, bx + p * 3.1, by + lift * 0.42, billow + 0.55 - p * 0.35);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      const mat = shroudRef.current.material as THREE.MeshPhysicalMaterial;
      mat.opacity = Math.max(0, 0.92 * (1 - p * 1.15));
      shroudRef.current.visible = p < 0.97 && chapter === 0;
    }

    if (medallionRef.current) {
      const targetScale = chapter === 0 ? 0.92 : chapter === 1 ? 0.72 : chapter === 4 ? 0.72 : 0.001;
      const s = THREE.MathUtils.lerp(medallionRef.current.scale.x, targetScale, Math.min(delta * 5, 1));
      medallionRef.current.scale.setScalar(Math.max(s, 0.001));
      medallionRef.current.visible = s > 0.02;

      // Offset medallion clear of headline copy in Chapter 0, lower horizon in Chapter 4
      const targetX = chapter === 0 ? (sizeWidth < 768 ? 0 : 1.35) : chapter === 1 ? 1.55 : 0;
      const targetY = chapter === 0 ? (sizeWidth < 768 ? -0.58 : 0.1) : chapter === 4 ? -1.05 : 0.2;
      medallionRef.current.position.x = THREE.MathUtils.lerp(medallionRef.current.position.x, targetX, Math.min(delta * 4, 1));
      medallionRef.current.position.y = THREE.MathUtils.lerp(medallionRef.current.position.y, targetY, Math.min(delta * 4, 1));
    }
  });

  if (!visible && chapter !== 0 && chapter !== 1 && chapter !== 4) return null;

  return (
    <Group ref={medallionRef} position={[0, 0.25, 0]}>
      {/* Orbital Precision Rings */}
      <Mesh rotation={[Math.PI / 2.2, 0.2, 0]}>
        <TorusGeometry args={[1.82, 0.018, 16, 100]} />
        <MeshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.85} metalness={0.8} roughness={0.2} />
      </Mesh>
      <Mesh rotation={[0.45, -0.35, 0.2]}>
        <TorusGeometry args={[2.12, 0.012, 16, 100]} />
        <MeshStandardMaterial color={isDark ? '#e2e8f0' : '#334155'} metalness={0.85} roughness={0.25} transparent opacity={0.55} />
      </Mesh>

      <Float speed={1.5} rotationIntensity={0.06} floatIntensity={0.18}>
        <Group>
          {/* Metallic disc backing */}
          <Mesh rotation={[Math.PI / 2, 0, 0]}>
            <CylinderGeometry args={[1.22, 1.26, 0.14, 64]} />
            <MeshPhysicalMaterial color={isDark ? '#111115' : '#e2e4ea'} metalness={0.82} roughness={0.22} clearcoat={0.9} />
          </Mesh>

          {/* Neon edge rim */}
          <Mesh position={[0, 0, 0.075]}>
            <TorusGeometry args={[1.22, 0.026, 16, 80]} />
            <MeshStandardMaterial
              color="#60a5fa"
              emissive="#3b82f6"
              emissiveIntensity={0.6 + revealProgress * 0.9}
              roughness={0.2}
            />
          </Mesh>

          {/* Real Portrait */}
          {chapter === 0 && (
            <Html
              transform
              distanceFactor={3.9}
              position={[0, 0, 0.095]}
              style={{ pointerEvents: 'none', opacity: Math.max(0.28, revealProgress) }}
            >
              <div className="w-[238px] h-[238px] rounded-full overflow-hidden border border-white/25 shadow-[0_0_65px_rgba(59,130,246,0.4)] bg-black select-none">
                <img
                  src="https://i.postimg.cc/x83ngBwN/profile.jpg"
                  alt="Vishal Rathod"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            </Html>
          )}
        </Group>
      </Float>

      {/* Interactive billowing silk shroud over the medallion in Chapter 0 */}
      <Mesh ref={shroudRef} position={[0, 0, 0.55]}>
        <PlaneGeometry args={[4.4, 3.6, 28, 22]} />
        <MeshPhysicalMaterial
          color={isDark ? '#1e222b' : '#ddd9d0'}
          emissive={isDark ? '#0f172a' : '#cbd5e1'}
          emissiveIntensity={isDark ? 0.25 : 0.12}
          roughness={isDark ? 0.38 : 0.48}
          metalness={isDark ? 0.28 : 0.12}
          clearcoat={0.4}
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
        />
      </Mesh>
    </Group>
  );
};

/**
 * 360° Orbiting Project Monoliths for Chapter 03 (Work).
 */
const ProjectOrbitRing: React.FC<{
  visible: boolean;
  isDark: boolean;
  selectedIdx: number;
  onSelect: (idx: number) => void;
  onInspect: (p: StudioProject) => void;
}> = ({ visible, isDark, selectedIdx, onSelect, onInspect }) => {
  const ringRef = useRef<THREE.Group>(null);
  const count = PROJECTS.length;
  const radius = 4.2;

  useFrame((_, delta) => {
    if (!ringRef.current) return;
    const targetScale = visible ? 1 : 0.01;
    const s = THREE.MathUtils.lerp(ringRef.current.scale.x, targetScale, Math.min(delta * 5, 1));
    ringRef.current.scale.setScalar(Math.max(s, 0.01));
    ringRef.current.visible = s > 0.03;

    // Smoothly spin the entire 360° ring to face the selected project toward the front camera
    const targetRot = -((selectedIdx / count) * Math.PI * 2);
    // Shortest-path angle lerp
    let diff = targetRot - ringRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ringRef.current.rotation.y += diff * Math.min(delta * 5, 1);
  });

  return (
    <Group ref={ringRef} position={[0, 0.1, 0]}>
      {PROJECTS.map((proj, idx) => {
        const angle = (idx / count) * Math.PI * 2;
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;
        const isSelected = idx === selectedIdx;
        // Compute circular distance so rear cards never bleed reversed Html text through
        let circDiff = Math.abs(idx - selectedIdx);
        if (circDiff > count / 2) circDiff = count - circDiff;
        const showHtml = visible && circDiff <= 1;

        return (
          <Group
            key={proj.id}
            position={[x, isSelected ? 0.15 : -0.1, z]}
            rotation={[0, angle, 0]}
            onClick={(e: any) => {
              e.stopPropagation();
              if (isSelected) onInspect(proj);
              else onSelect(idx);
            }}
          >
            <Mesh>
              <BoxGeometry args={[2.0, 2.55, 0.14]} />
              <MeshPhysicalMaterial
                color={
                  isDark
                    ? isSelected ? '#12151d' : '#090b10'
                    : isSelected ? '#f8f7f3' : '#e7e4dc'
                }
                metalness={isDark ? 0.55 : 0.18}
                roughness={0.28}
                clearcoat={0.75}
                emissive={proj.accentColor}
                emissiveIntensity={isSelected ? (isDark ? 0.18 : 0.08) : 0.02}
              />
            </Mesh>

            {/* Accent top bar */}
            <Mesh position={[0, 1.28, 0.05]}>
              <BoxGeometry args={[2.0, 0.045, 0.06]} />
              <MeshBasicMaterial color={proj.accentColor} />
            </Mesh>

            {showHtml && (
              <Html
                transform
                distanceFactor={4.4}
                position={[0, 0, 0.09]}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  className={`w-[200px] h-[256px] p-3.5 rounded-xl flex flex-col justify-between border transition-all select-none ${
                    isDark
                      ? isSelected
                        ? 'border-white/35 bg-[#0c0e15] text-white shadow-[0_0_40px_rgba(0,0,0,0.85)]'
                        : 'border-white/10 bg-[#080a0f]/95 text-white opacity-50'
                      : isSelected
                        ? 'border-black/20 bg-[#fbfaf7] text-charcoal-950 shadow-[0_20px_50px_rgba(0,0,0,0.16)]'
                        : 'border-black/10 bg-[#efede7]/95 text-charcoal-900 opacity-55'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[8.5px] font-mono uppercase tracking-[0.16em]">
                      <span style={{ color: proj.accentColor }}>{proj.index} · {proj.timeline}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[7.5px] ${isDark ? 'bg-white/10' : 'bg-black/8'}`}>
                        {proj.ownershipType === 'ux-led' ? 'UX-LED' : 'AI-ASSISTED'}
                      </span>
                    </div>
                    <h4 className="studio-display text-xl leading-tight mt-2">{proj.title}</h4>
                    <p className={`text-[9.5px] mt-1 line-clamp-2 ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>{proj.subtitle}</p>
                  </div>

                  {proj.coverImageUrl ? (
                    <div className={`h-20 rounded-lg overflow-hidden border ${isDark ? 'border-white/10 bg-black/40' : 'border-black/10 bg-black/5'}`}>
                      <img
                        src={proj.coverImageUrl}
                        alt={proj.title}
                        className={`w-full h-full ${proj.id === 'tarang' ? 'object-contain bg-white p-1' : 'object-cover'}`}
                      />
                    </div>
                  ) : (
                    <div
                      className={`h-20 rounded-lg border flex items-center justify-center font-mono text-[9px] uppercase tracking-widest ${isDark ? 'border-white/10 text-white/75' : 'border-black/10 text-neutral-700'}`}
                      style={{
                        background: isDark
                          ? `radial-gradient(circle at 30% 30%, ${proj.accentColor}40, rgba(0,0,0,0.45))`
                          : `radial-gradient(circle at 30% 30%, ${proj.accentColor}30, rgba(255,255,255,0.65))`,
                      }}
                    >
                      {proj.category.split(' · ')[0]}
                    </div>
                  )}

                  <div className={`flex items-center justify-between text-[8.5px] font-mono uppercase tracking-wider ${isDark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    <span className="truncate">{proj.ownershipLabel}</span>
                    {isSelected && (
                      <span className={`font-bold shrink-0 ${isDark ? 'text-white' : 'text-charcoal-950'}`}>Tap →</span>
                    )}
                  </div>
                </div>
              </Html>
            )}
          </Group>
        );
      })}
    </Group>
  );
};

/**
 * 360° Choreographed Camera Rig.
 * Smoothly sweeps around the studio stage for each chapter AND respects free drag orbit.
 */
const CameraRig: React.FC<{
  chapter: number;
  revealProgress: number;
  freeOrbitYaw: number;
  freeOrbitPitch: number;
}> = ({ chapter, revealProgress, freeOrbitYaw, freeOrbitPitch }) => {
  const { camera, size } = useThree();
  const isMobile = size.width < 768;
  const targetLook = useMemo(() => new THREE.Vector3(0, 0.25, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta * 3.4, 0.12);

    // Chapter camera choreography (azimuth, height, distance, lookAtY)
    const configs = [
      // 0 Reveal: Dramatic sweeping angle as curtain pulls back
      { yaw: -0.18 + revealProgress * 0.3, pitch: 0.06, dist: isMobile ? 7.8 : 6.4 - revealProgress * 0.35, lookY: isMobile ? -0.15 : 0.1 },
      // 1 Origin: Swept right facing dot-matrix inspection grid
      { yaw: 0.42, pitch: 0.12, dist: isMobile ? 9.2 : 7.1, lookY: 0.2 },
      // 2 Work: Pulled back cleanly so front monolith sits nicely between top HUD & bottom bar
      { yaw: 0, pitch: 0.08, dist: isMobile ? 12.6 : 10.2, lookY: 0.15 },
      // 3 Craft: Low cinematic glide into the wing wave
      { yaw: -0.34, pitch: 0.22, dist: isMobile ? 9.5 : 7.4, lookY: -0.1 },
      // 4 Contact: Calm wide horizon pull-back
      { yaw: 0.08, pitch: 0.3, dist: isMobile ? 10.4 : 8.6, lookY: -0.45 },
    ];

    const cfg = configs[chapter] ?? configs[0];
    const yaw = cfg.yaw + freeOrbitYaw + state.pointer.x * 0.12;
    const pitch = THREE.MathUtils.clamp(cfg.pitch + freeOrbitPitch + state.pointer.y * 0.06, -0.35, 0.85);
    const dist = cfg.dist;

    const px = Math.sin(yaw) * Math.cos(pitch) * dist;
    const py = Math.sin(pitch) * dist + 0.35;
    const pz = Math.cos(yaw) * Math.cos(pitch) * dist;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, dt);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py, dt);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, pz, dt);

    targetLook.y = THREE.MathUtils.lerp(targetLook.y, cfg.lookY, dt);
    camera.lookAt(targetLook);
  });

  return null;
};

interface CinemaStage3DProps {
  isDark: boolean;
  chapter: number;
  revealProgress: number;
  freeOrbitYaw: number;
  freeOrbitPitch: number;
  selectedProjectIdx: number;
  onSelectProject: (idx: number) => void;
  onInspectProject: (project: StudioProject) => void;
}

const CinemaStage3D: React.FC<CinemaStage3DProps> = ({
  isDark,
  chapter,
  revealProgress,
  freeOrbitYaw,
  freeOrbitPitch,
  selectedProjectIdx,
  onSelectProject,
  onInspectProject,
}) => {
  const bgHex = isDark ? '#050507' : '#EFECE6';

  return (
    <div className={`fixed inset-0 z-0 transition-colors duration-500 ${isDark ? 'bg-[#050507]' : 'bg-[#EFECE6]'}`}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.6, 5.9], fov: 44 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Color attach="background" args={[bgHex]} />
        <Fog attach="fog" args={[bgHex, 9, 24]} />

        <AmbientLight intensity={isDark ? 0.45 : 0.95} />
        <DirectionalLight position={[3, 6, 4]} intensity={isDark ? 1.45 : 1.15} color="#ffffff" />
        <PointLight position={[-4, 2, 3]} intensity={isDark ? 1.2 : 0.65} color="#3b82f6" />
        <PointLight position={[4, 1, -3]} intensity={isDark ? 1.0 : 0.45} color="#6366f1" />

        <StudioRigLights chapter={chapter} isDark={isDark} />

        {/* Reflective studio floor */}
        <Mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
          <CircleGeometry args={[18, 64]} />
          <MeshStandardMaterial
            color={isDark ? '#09090d' : '#e4e0d6'}
            metalness={isDark ? 0.85 : 0.15}
            roughness={isDark ? 0.28 : 0.55}
          />
        </Mesh>

        <MorphingParticleField chapter={chapter} isDark={isDark} />

        <RevealCenterpiece
          visible={chapter === 0 || chapter === 1 || chapter === 4}
          revealProgress={revealProgress}
          chapter={chapter}
          isDark={isDark}
        />

        <ProjectOrbitRing
          visible={chapter === 2}
          isDark={isDark}
          selectedIdx={selectedProjectIdx}
          onSelect={onSelectProject}
          onInspect={onInspectProject}
        />

        <CameraRig
          chapter={chapter}
          revealProgress={revealProgress}
          freeOrbitYaw={freeOrbitYaw}
          freeOrbitPitch={freeOrbitPitch}
        />
      </Canvas>

      {/* Subtle vignette to sharpen typography readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 48%, transparent 38%, rgba(5,5,7,0.72) 100%)'
            : 'radial-gradient(circle at 50% 48%, transparent 45%, rgba(220,214,203,0.55) 100%)',
        }}
      />
    </div>
  );
};

export default CinemaStage3D;
