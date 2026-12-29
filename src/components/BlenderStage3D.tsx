import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import { Environment, Float, Lightformer, useGLTF, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useWalkthrough } from '../context/WalkthroughContext';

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

/* Custom GLSL 360° Morph Constellation bridging the Cube Sculpture -> Screen Plane */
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
    float ang = uTime * 0.4 + aColorMix * 6.2831;
    pos.x += sin(ang) * burst * 1.4;
    pos.y += cos(ang * 1.2) * burst * 0.9;
    pos.z += sin(ang * 0.8) * burst * 1.05;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = 16.0 / max(2.2, -mvPos.z);
    vMix = aColorMix;
    vAlpha = 0.22 + burst * 0.68;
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
  const { scrollProgress, reducedMotion, isMobile, theme } = useWalkthrough();
  const count = isMobile ? 650 : 1650;
  const smoothRef = useRef(0);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const cubePos = new Float32Array(count * 3);
    const phonePos = new Float32Array(count * 3);
    const colorMix = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const face = i % 6;
      const u = (Math.random() - 0.5) * 3.1;
      const v = (Math.random() - 0.5) * 3.1;
      const half = 1.55;
      let cx = u;
      let cy = v;
      let cz = half;
      if (face === 1) cz = -half;
      else if (face === 2) {
        cx = half;
        cz = u;
      } else if (face === 3) {
        cx = -half;
        cz = u;
      } else if (face === 4) {
        cy = half;
        cz = u;
      } else if (face === 5) {
        cy = -half;
        cz = u;
      }
      cubePos[i * 3] = cx;
      cubePos[i * 3 + 1] = cy;
      cubePos[i * 3 + 2] = cz - 0.8;

      phonePos[i * 3] = (Math.random() - 0.5) * 1.95;
      phonePos[i * 3 + 1] = (Math.random() - 0.5) * 3.65;
      phonePos[i * 3 + 2] = (Math.random() - 0.5) * 0.18 + 0.5;

      colorMix[i] = Math.random();
    }

    g.setAttribute('position', new THREE.BufferAttribute(cubePos, 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(phonePos, 3));
    g.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    return g;
  }, [count]);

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

/* REAL Blender 4.5 3D Avatar Medallion walking through the 360° portfolio */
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

    let tx = 0;
    let ty = 0.05;
    let tz = 1.65;
    let ts = isMobile ? 0.56 : 0.88;
    let ry = Math.sin(state.clock.elapsedTime * 0.55) * 0.16;

    if (activeChapter === 1) {
      tx = 0;
      ty = isMobile ? 0.55 : 0.08;
      tz = isMobile ? 0.9 : 1.5;
      ts = isMobile ? 0.56 : 0.92;
    } else if (activeChapter === 2) {
      tx = isMobile ? 0 : -2.6;
      ty = isMobile ? 1.5 : 0.85;
      tz = -0.8;
      ts = isMobile ? 0.28 : 0.58;
      ry = 0.42;
    } else if (activeChapter === 3) {
      // Quietly tuck away on mobile #work so curved carousel & filter tabs stay spotless!
      tx = isMobile ? 1.4 : 3.25;
      ty = isMobile ? 2.4 : 1.35;
      tz = -2.6;
      ts = isMobile ? 0.001 : 0.42;
      ry = -0.5 + scrollProgress * 1.4;
    } else if (activeChapter === 4) {
      tx = isMobile ? 0 : 2.85;
      ty = isMobile ? 1.4 : 0.5;
      tz = -1.2;
      ts = isMobile ? 0.001 : 0.56;
      ry = -0.35 + scrollProgress * 2.1;
    } else {
      tx = isMobile ? 0 : 2.55;
      ty = isMobile ? 1.4 : 0.8;
      tz = -0.6;
      ts = isMobile ? 0.001 : 0.6;
      ry = state.clock.elapsedTime * 0.35;
    }

    g.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 3.8));
    g.scale.lerp(new THREE.Vector3(ts, ts, ts), Math.min(1, dt * 4.5));
    g.visible = g.scale.x > 0.04;

    if (!reducedMotion && g.visible) {
      g.rotation.y += (ry + state.pointer.x * 0.24 - g.rotation.y) * Math.min(1, dt * 4.5);
      g.rotation.x += (-state.pointer.y * 0.16 - g.rotation.x) * Math.min(1, dt * 4.5);
    }

    const tealRing = cloned.getObjectByName('GyroTeal');
    const violetRing = cloned.getObjectByName('GyroViolet');
    if (tealRing && !reducedMotion && g.visible) tealRing.rotation.z += dt * 0.45;
    if (violetRing && !reducedMotion && g.visible) violetRing.rotation.x -= dt * 0.32;
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.14}>
        <primitive object={cloned} />
      </Float>
    </group>
  );
};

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
    const goalScale = showCube ? (isMobile ? 0.5 : 0.9) : 0.02;
    g.scale.lerp(new THREE.Vector3(goalScale, goalScale, goalScale), Math.min(1, dt * 3.8));
    g.visible = g.scale.x > 0.04;

    const tx = activeChapter === 1 ? 0 : Math.sin(scrollProgress * Math.PI * 2) * 1.9;
    const ty = activeChapter === 1 ? 0 : Math.cos(scrollProgress * Math.PI * 2) * 0.45;
    g.position.lerp(new THREE.Vector3(tx, ty, -2.5), Math.min(1, dt * 3.5));

    if (!reducedMotion && g.visible) {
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

const BlenderCraftOrb: React.FC = () => {
  const { scene } = useGLTF('/models/craft_orb.glb');
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const groupRef = useRef<THREE.Group>(null);
  const { activeChapter, activeSkillIndex, isMobile, reducedMotion } = useWalkthrough();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const showOrb = !isMobile && (activeChapter === 4 || activeChapter === 5);
    const goalScale = showOrb ? (activeChapter === 4 ? 0.72 : 0.52) : 0.01;
    g.scale.lerp(new THREE.Vector3(goalScale, goalScale, goalScale), Math.min(1, dt * 4.2));
    g.visible = g.scale.x > 0.04;

    const tx = activeChapter === 4 ? 3.55 : 3.25;
    const ty = activeChapter === 4 ? 1.55 : 1.45;
    g.position.lerp(new THREE.Vector3(tx, ty, -2.2), Math.min(1, dt * 3.8));

    if (!reducedMotion && g.visible) {
      const targetRotY = activeSkillIndex * (Math.PI / 2) + state.clock.elapsedTime * 0.22;
      g.rotation.y += (targetRotY - g.rotation.y) * Math.min(1, dt * 3.5);
      g.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.22 - state.pointer.y * 0.18;

      const tRing = cloned.getObjectByName('AstrolabeTeal');
      const vRing = cloned.getObjectByName('AstrolabeViolet');
      const gRing = cloned.getObjectByName('AstrolabeGold');
      if (tRing) tRing.rotation.z += dt * 0.45;
      if (vRing) vRing.rotation.x -= dt * 0.35;
      if (gRing) gRing.rotation.y += dt * 0.28;
    }
  });

  return (
    <group ref={groupRef} scale={0}>
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.14}>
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
  const { theme, reducedMotion, isMobile } = useWalkthrough();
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
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ fov: 38, near: 0.1, far: 60, position: [0, 0.15, 7.6] }}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          onCreated={handleCanvasCreated}
        >
          <ambientLight intensity={theme === 'dark' ? 0.48 : 0.78} />
          <directionalLight position={[4, 5, 5]} intensity={theme === 'dark' ? 1.45 : 1.7} />
          <pointLight position={[-4, 1, 3]} intensity={1.65} color="#18B8D8" distance={16} />
          <pointLight position={[4, -2, 3]} intensity={1.45} color="#8B5CF6" distance={16} />

          <Environment resolution={64} frames={1}>
            <Lightformer form="ring" intensity={2.1} position={[0, 4, 3]} scale={6} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.7} position={[-5, 2, 2]} scale={[5, 2, 1]} color="#18B8D8" />
            <Lightformer form="rect" intensity={1.5} position={[5, -2, 2]} scale={[5, 2, 1]} color="#8B5CF6" />
          </Environment>

          <Suspense fallback={null}>
            <MorphBridgeParticles />
            <BlenderCubeSculpture />
            <BlenderAvatarGuide />
            {!isMobile && <BlenderCraftOrb />}
          </Suspense>

          {!reducedMotion && !isMobile && theme === 'dark' && (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.94} intensity={0.28} mipmapBlur />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </StageErrorBoundary>
  );
};

// Only preload the 3 active GLB assets (removed unused spatial_phone & phone_pedestal preloads!)
useGLTF.preload('/models/vishal_avatar_rig.glb');
useGLTF.preload('/models/studio_sculpture.glb');
useGLTF.preload('/models/craft_orb.glb');
