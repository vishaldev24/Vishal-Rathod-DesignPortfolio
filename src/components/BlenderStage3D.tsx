import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF, useTexture, Float } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useWalkthrough } from '../context/WalkthroughContext';
import { PROJECTS, type ProjectRecord } from '../data/portfolio';

/* Procedural Rear Monogram Texture for the 3D Avatar Medallion back */
function buildMonogramTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B0E17';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#F5C451';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 256, 210, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(24,184,216,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 178, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#F4F5F8';
    ctx.font = '800 132px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VR', 256, 246);

    ctx.fillStyle = '#18B8D8';
    ctx.font = '600 22px monospace';
    ctx.fillText('PRODUCT DESIGNER', 256, 336);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/* Crisp UI preview textures mapped right-side-up onto Blender's ScreenPlane */
function buildProjectScreenTexture(project: ProjectRecord): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1080;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#080A12';
    ctx.fillRect(0, 0, 512, 1080);

    ctx.strokeStyle = 'rgba(24,184,216,0.06)';
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1080);
      ctx.stroke();
    }
    for (let y = 0; y < 1080; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#98A0B3';
    ctx.font = '600 18px monospace';
    ctx.fillText('9:41', 36, 48);
    ctx.fillText(`CASE ${project.index} / 07`, 332, 48);

    ctx.fillStyle = project.accent;
    ctx.beginPath();
    ctx.roundRect(36, 108, 210, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#07080D';
    ctx.font = '700 15px monospace';
    ctx.fillText(project.ownershipType === 'ux-led' ? 'UX HANDS-ON' : 'AI-DIRECTED', 56, 132);

    ctx.fillStyle = '#F4F5F8';
    ctx.font = '800 54px sans-serif';
    ctx.fillText(project.title.slice(0, 14), 36, 224);

    ctx.fillStyle = '#98A0B3';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(project.screenSubtitle, 36, 268);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.strokeStyle = project.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(36, 326, 440, 320, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = project.accent;
    ctx.font = '700 18px monospace';
    ctx.fillText('SYSTEM SNAPSHOT', 66, 386);
    ctx.fillStyle = '#F4F5F8';
    ctx.font = '700 30px sans-serif';
    ctx.fillText(project.screenStat, 66, 444);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 19px sans-serif';
    ctx.fillText(project.timeline + ' · ' + project.role.slice(0, 24), 66, 512);

    let px = 66;
    project.skills.slice(0, 2).forEach((sk) => {
      const w = Math.min(180, sk.length * 10 + 28);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.roundRect(px, 560, w, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#F4F5F8';
      ctx.font = '600 14px monospace';
      ctx.fillText(sk.slice(0, 14), px + 14, 586);
      px += w + 12;
    });

    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.beginPath();
      ctx.roundRect(36, 688 + i * 102, 440, 82, 18);
      ctx.fill();
      ctx.fillStyle = i === 0 ? project.accent : '#27272A';
      ctx.beginPath();
      ctx.roundRect(62, 718 + i * 102, 18, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#F4F5F8';
      ctx.font = '600 20px sans-serif';
      const label = i === 0 ? 'Problem Framing' : i === 1 ? 'UX Flow & System' : 'QA & Launch';
      ctx.fillText(label, 98, 735 + i * 102);
    }

    ctx.fillStyle = 'rgba(244,245,248,0.45)';
    ctx.beginPath();
    ctx.roundRect(186, 1034, 140, 6, 3);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/* Custom GLSL 360° Morph Constellation bridging the Cube Sculpture -> Smartphone Screen! */
const MORPH_VERT = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aColorMix;
  uniform float uMorph;
  uniform float uTime;
  varying float vMix;
  varying float vAlpha;

  void main() {
    float burst = sin(uMorph * 3.14159);
    vec3 pos = mix(position, aTarget, uMorph);
    // Outward swirl bloom during the cube-to-screen morph seam
    float ang = uTime * 0.4 + aColorMix * 6.2831;
    pos.x += sin(ang) * burst * 1.45;
    pos.y += cos(ang * 1.2) * burst * 0.95;
    pos.z += sin(ang * 0.8) * burst * 1.1;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = 18.0 / max(2.2, -mvPos.z);
    vMix = aColorMix;
    vAlpha = 0.25 + burst * 0.72;
  }
`;

const MORPH_FRAG = /* glsl */ `
  varying float vMix;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    vec3 teal = vec3(0.094, 0.722, 0.847);
    vec3 violet = vec3(0.545, 0.361, 0.965);
    vec3 gold = vec3(0.961, 0.769, 0.318);
    vec3 col = vMix < 0.45 ? teal : (vMix < 0.82 ? violet : gold);
    gl_FragColor = vec4(col, smoothstep(0.5, 0.1, r) * vAlpha);
  }
`;

const MorphBridgeParticles: React.FC = () => {
  const { scrollProgress, reducedMotion, theme } = useWalkthrough();
  const count = 2400;
  const smoothRef = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const cubePos = new Float32Array(count * 3);
    const phonePos = new Float32Array(count * 3);
    const colorMix = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Cube shell / orbital halo
      const face = i % 6;
      const u = (Math.random() - 0.5) * 3.1;
      const v = (Math.random() - 0.5) * 3.1;
      const half = 1.55;
      let cx = u;
      let cy = v;
      let cz = half;
      if (face === 1) cz = -half;
      else if (face === 2) { cx = half; cz = u; }
      else if (face === 3) { cx = -half; cz = u; }
      else if (face === 4) { cy = half; cz = u; }
      else if (face === 5) { cy = -half; cz = u; }
      cubePos[i * 3] = cx;
      cubePos[i * 3 + 1] = cy;
      cubePos[i * 3 + 2] = cz - 0.8;

      // Rectangular mobile screen silhouette
      phonePos[i * 3] = (Math.random() - 0.5) * 1.95;
      phonePos[i * 3 + 1] = (Math.random() - 0.5) * 3.65;
      phonePos[i * 3 + 2] = (Math.random() - 0.5) * 0.18 + 0.5;

      colorMix[i] = Math.random();
    }

    g.setAttribute('position', new THREE.BufferAttribute(cubePos, 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(phonePos, 3));
    g.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uMorph: { value: 0 },
      uTime: { value: 0 },
    }),
    []
  );

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame((state, delta) => {
    const targetMorph = THREE.MathUtils.clamp((scrollProgress - 0.18) / 0.36, 0, 1);
    smoothRef.current += (targetMorph - smoothRef.current) * Math.min(1, delta * 5);
    uniforms.uMorph.value = smoothRef.current;
    uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        vertexShader={MORPH_VERT}
        fragmentShader={MORPH_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
};

/* REAL Blender 4.5 3D Avatar Medallion walking through the entire 360° portfolio */
const BlenderAvatarGuide: React.FC = () => {
  const { scene } = useGLTF('/models/vishal_avatar_rig.glb');
  const avatarTex = useTexture('/assets/vishal-avatar.webp');
  const monogramTex = useMemo(() => buildMonogramTexture(), []);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const { scrollProgress, activeChapter, isMobile, reducedMotion } = useWalkthrough();

  useEffect(() => {
    avatarTex.flipY = false;
    avatarTex.colorSpace = THREE.SRGBColorSpace;
    avatarTex.needsUpdate = true;
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.name === 'AvatarPortraitDisc') {
          mesh.material = new THREE.MeshBasicMaterial({ map: avatarTex, toneMapped: false });
        } else if (mesh.name === 'AvatarRearDisc') {
          mesh.material = new THREE.MeshBasicMaterial({ map: monogramTex, toneMapped: false });
        }
      }
    });
    return () => monogramTex.dispose();
  }, [cloned, avatarTex, monogramTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    // Choreographed 360° spatial walkthrough path through ALL 5 chapters!
    let tx = 0;
    let ty = 0.05;
    let tz = 1.65;
    let ts = isMobile ? 0.62 : 0.88;
    let ry = Math.sin(state.clock.elapsedTime * 0.55) * 0.16;

    if (activeChapter === 1) {
      // Hero center spotlight framing the kinetic type rows & floating cards
      tx = 0;
      ty = isMobile ? 0.55 : 0.08;
      tz = isMobile ? 0.9 : 1.5;
      ts = isMobile ? 0.58 : 0.92;
    } else if (activeChapter === 2) {
      // Origin guide drifting left above/beside the waving cards
      tx = isMobile ? 0 : -2.6;
      ty = isMobile ? 1.5 : 0.85;
      tz = -0.8;
      ts = isMobile ? 0.34 : 0.58;
      ry = 0.42;
    } else if (activeChapter === 3) {
      // Gracefully steps back as floating halo so Blender Phone takes center stage
      tx = isMobile ? 1.15 : 3.25;
      ty = isMobile ? 1.95 : 1.35;
      tz = -2.4;
      ts = isMobile ? 0.24 : 0.42;
      ry = -0.5 + scrollProgress * 1.4;
    } else if (activeChapter === 4) {
      // Craft Lab right-side floating companion
      tx = isMobile ? 0 : 2.85;
      ty = isMobile ? 1.4 : 0.5;
      tz = -1.2;
      ts = isMobile ? 0.32 : 0.56;
      ry = -0.35 + scrollProgress * 2.1;
    } else {
      // Contact warm front-right farewell orbit (rotates smoothly full 360°)
      tx = isMobile ? 0 : 2.55;
      ty = isMobile ? 1.4 : 0.8;
      tz = -0.6;
      ts = isMobile ? 0.32 : 0.6;
      ry = state.clock.elapsedTime * 0.35;
    }

    g.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 3.8));
    g.scale.lerp(new THREE.Vector3(ts, ts, ts), Math.min(1, dt * 4.2));

    if (!reducedMotion) {
      g.rotation.y += (ry + state.pointer.x * 0.24 - g.rotation.y) * Math.min(1, dt * 4.5);
      g.rotation.x += (-state.pointer.y * 0.16 - g.rotation.x) * Math.min(1, dt * 4.5);
    }

    // Subtle counter-rotation on Blender gyro rings inside the avatar rig
    const tealRing = cloned.getObjectByName('GyroTeal');
    const violetRing = cloned.getObjectByName('GyroViolet');
    if (tealRing && !reducedMotion) tealRing.rotation.z += dt * 0.45;
    if (violetRing && !reducedMotion) violetRing.rotation.x -= dt * 0.32;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.14}>
        <primitive object={cloned} />
      </Float>
    </group>
  );
};

/* Upgraded Cube/Sculpture smoothly morphing away as Phone enters in #work */
const BlenderCubeSculpture: React.FC = () => {
  const { scene } = useGLTF('/models/studio_sculpture.glb');
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const { scrollProgress, activeChapter, isMobile, reducedMotion } = useWalkthrough();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const showCube = activeChapter === 1 || activeChapter === 2;
    const goalScale = showCube ? (isMobile ? 0.56 : 0.92) : 0.02;
    g.scale.lerp(new THREE.Vector3(goalScale, goalScale, goalScale), Math.min(1, dt * 3.8));
    g.visible = g.scale.x > 0.04;

    const tx = activeChapter === 1 ? 0 : Math.sin(scrollProgress * Math.PI * 2) * 1.9;
    const ty = activeChapter === 1 ? 0 : Math.cos(scrollProgress * Math.PI * 2) * 0.45;
    g.position.lerp(new THREE.Vector3(tx, ty, -2.5), Math.min(1, dt * 3.5));

    if (!reducedMotion) {
      g.rotation.y = scrollProgress * Math.PI * 2.5 + state.clock.elapsedTime * 0.16;
      g.rotation.x = Math.sin(scrollProgress * Math.PI * 2) * 0.35;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={cloned} />
    </group>
  );
};

/* REAL Blender 4.5 Titanium Smartphone Chassis rising smoothly from the Morph Seam in #work */
const BlenderPhoneShowcase: React.FC = () => {
  const { scene } = useGLTF('/models/spatial_phone.glb');
  const groupRef = useRef<THREE.Group>(null);
  const { activeProjectIndex, phoneOrbitOffset, isMobile, reducedMotion } = useWalkthrough();

  const textures = useMemo(() => PROJECTS.map((p) => buildProjectScreenTexture(p)), []);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  useEffect(() => {
    const tex = textures[activeProjectIndex];
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && obj.name === 'ScreenPlane') {
        (obj as THREE.Mesh).material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
      }
    });
  }, [cloned, textures, activeProjectIndex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const workEl = document.getElementById('work');
    let visibleTarget = 0;
    if (workEl) {
      const r = workEl.getBoundingClientRect();
      visibleTarget = r.top < window.innerHeight * 0.45 && r.bottom > window.innerHeight * 0.42 ? 1 : 0;
    }

    const goalScale = visibleTarget * (isMobile ? 0.5 : 0.78);
    const nextScale = g.scale.x + (goalScale - g.scale.x) * Math.min(1, dt * 6);
    g.scale.setScalar(nextScale);
    g.visible = nextScale > 0.04;

    g.position.set(
      isMobile ? 0 : 0.06,
      (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.1) * 0.05) + (isMobile ? 0.05 : -0.14),
      1.0
    );
    g.rotation.y = phoneOrbitOffset + (reducedMotion ? 0 : state.pointer.x * 0.2);
    g.rotation.x = reducedMotion ? 0 : -state.pointer.y * 0.1;
  });

  return (
    <group ref={groupRef} scale={0}>
      <Float speed={1.5} rotationIntensity={0.07} floatIntensity={0.1}>
        <primitive object={cloned} />
      </Float>
    </group>
  );
};

const StageDegradedBackdrop: React.FC = () => (
  <div
    className="fixed inset-0 z-0 pointer-events-none"
    aria-hidden="true"
    data-stage-fallback="true"
    style={{
      backgroundColor: 'var(--bg)',
      backgroundImage:
        'radial-gradient(circle at 22% 24%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 46%), radial-gradient(circle at 78% 76%, color-mix(in srgb, var(--accent-violet) 16%, transparent), transparent 48%)',
    }}
  >
    <div className="absolute inset-0 spatial-grid" />
  </div>
);

interface StageErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

class StageErrorBoundary extends React.Component<StageErrorBoundaryProps, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[StageErrorBoundary] 3D stage render error:', error, errorInfo.componentStack);
  }
  render() {
    return this.state.err ? (this.props.fallback ?? null) : this.props.children;
  }
}

export const BlenderStage3D: React.FC = () => {
  const { theme, reducedMotion } = useWalkthrough();
  const [ok, setOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.WebGLRenderingContext) {
      setOk(false);
      return;
    }
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (gl) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        setOk(true);
      } else {
        setOk(false);
      }
    } catch {
      setOk(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
    };
  }, []);

  const handleCanvasCreated = useCallback(({ gl }: RootState) => {
    cleanupListenersRef.current?.();
    const canvas = gl.domElement;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      console.warn('[BlenderStage3D] WebGL context lost; showing static backdrop.');
      setContextLost(true);
    };

    const handleContextRestored = () => {
      console.info('[BlenderStage3D] WebGL context restored; resuming 3D stage.');
      setContextLost(false);
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    cleanupListenersRef.current = () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored, false);
    };
  }, []);

  if (!ok) return <StageDegradedBackdrop />;

  return (
    <StageErrorBoundary fallback={<StageDegradedBackdrop />}>
      {contextLost && <StageDegradedBackdrop />}
      <div
        className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-300 ${
          contextLost ? 'opacity-0' : 'opacity-100'
        }`}
        aria-hidden="true"
        data-webgl-status={contextLost ? 'lost' : 'active'}
      >
        <Canvas
          dpr={[1, 1.75]}
          camera={{ fov: 38, near: 0.1, far: 60, position: [0, 0.15, 7.6] }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={handleCanvasCreated}
        >
          <ambientLight intensity={theme === 'dark' ? 0.48 : 0.78} />
          <directionalLight position={[4, 5, 5]} intensity={theme === 'dark' ? 1.45 : 1.7} />
          <pointLight position={[-4, 1, 3]} intensity={1.7} color="#18B8D8" distance={16} />
          <pointLight position={[4, -2, 3]} intensity={1.5} color="#8B5CF6" distance={16} />

          <Environment resolution={128} frames={1}>
            <Lightformer form="ring" intensity={2.2} position={[0, 4, 3]} scale={6} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.8} position={[-5, 2, 2]} scale={[5, 2, 1]} color="#18B8D8" />
            <Lightformer form="rect" intensity={1.6} position={[5, -2, 2]} scale={[5, 2, 1]} color="#8B5CF6" />
            <Lightformer form="ring" intensity={1.2} position={[0, -3, 2]} scale={3} color="#F5C451" />
          </Environment>

          <Suspense fallback={null}>
            <MorphBridgeParticles />
            <BlenderCubeSculpture />
            <BlenderAvatarGuide />
            <BlenderPhoneShowcase />
          </Suspense>

          {!reducedMotion && theme === 'dark' && (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.94} intensity={0.32} mipmapBlur />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </StageErrorBoundary>
  );
};

useGLTF.preload('/models/vishal_avatar_rig.glb');
useGLTF.preload('/models/studio_sculpture.glb');
useGLTF.preload('/models/spatial_phone.glb');
