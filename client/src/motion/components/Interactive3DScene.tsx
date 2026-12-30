import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Scene3DPreset } from '../../types/designSchema';
import { Box, Rotate3D } from 'lucide-react';

export interface Interactive3DSceneProps {
  preset?: Scene3DPreset;
  glbDataUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  wireframe?: boolean;
  autoRotate?: boolean;
  speed?: number;
  reducedMotion?: boolean;
  className?: string;
}

function ProceduralMesh({
  preset,
  primaryColor,
  secondaryColor,
  wireframe,
  autoRotate,
  speed,
  reducedMotion,
}: {
  preset: Scene3DPreset;
  primaryColor: string;
  secondaryColor: string;
  wireframe: boolean;
  autoRotate: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (!groupRef.current || !autoRotate || reducedMotion) return;
    const d = Math.min(delta, 0.05) * speed;
    groupRef.current.rotation.y += d * 0.65;
    groupRef.current.rotation.x += d * 0.2;
  });

  const materialProps = {
    color: primaryColor,
    metalness: 0.78,
    roughness: 0.18,
    emissive: primaryColor,
    emissiveIntensity: 0.22,
    wireframe,
  };

  return (
    <Float speed={reducedMotion ? 0 : 1.8} rotationIntensity={0.25} floatIntensity={0.55}>
      <group ref={groupRef}>
        {preset === 'cyber-rings' ? (
          <>
            <mesh>
              <octahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0.4, 0]}>
              <torusGeometry args={[1.45, 0.06, 20, 72]} />
              <meshStandardMaterial
                color={secondaryColor}
                emissive={secondaryColor}
                emissiveIntensity={0.55}
                metalness={0.85}
                roughness={0.15}
                wireframe={wireframe}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 3, -0.5, 0.6]}>
              <torusGeometry args={[1.75, 0.035, 16, 72]} />
              <meshStandardMaterial
                color={primaryColor}
                emissive={primaryColor}
                emissiveIntensity={0.45}
                metalness={0.9}
                roughness={0.2}
                wireframe={wireframe}
              />
            </mesh>
          </>
        ) : preset === 'holo-cube' ? (
          <>
            <mesh>
              <boxGeometry args={[1.45, 1.45, 1.45]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
            <mesh rotation={[0.4, 0.4, 0]}>
              <boxGeometry args={[1.85, 1.85, 1.85]} />
              <meshStandardMaterial
                color={secondaryColor}
                emissive={secondaryColor}
                emissiveIntensity={0.4}
                wireframe
              />
            </mesh>
          </>
        ) : preset === 'neon-sphere' ? (
          <>
            <mesh>
              <icosahedronGeometry args={[1.15, 2]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[1.42, 1]} />
              <meshStandardMaterial
                color={secondaryColor}
                emissive={secondaryColor}
                emissiveIntensity={0.45}
                wireframe
              />
            </mesh>
          </>
        ) : preset === 'metallic-capsule' ? (
          <>
            <mesh rotation={[0.35, 0, 0.25]}>
              <capsuleGeometry args={[0.68, 1.2, 16, 32]} />
              <meshStandardMaterial {...materialProps} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0.2, 0]}>
              <torusGeometry args={[1.38, 0.05, 18, 64]} />
              <meshStandardMaterial
                color={secondaryColor}
                emissive={secondaryColor}
                emissiveIntensity={0.5}
              />
            </mesh>
          </>
        ) : (
          <mesh>
            <torusKnotGeometry args={[0.92, 0.28, 128, 28]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        )}
      </group>
    </Float>
  );
}

function LoadedGlbModel({
  dataUrl,
  autoRotate,
  speed,
  reducedMotion,
}: {
  dataUrl: string;
  autoRotate: boolean;
  speed: number;
  reducedMotion: boolean;
}) {
  const [sceneObj, setSceneObj] = useState<THREE.Object3D | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    loader.load(
      dataUrl,
      (gltf) => {
        if (!active) return;
        const root = gltf.scene.clone(true);
        // Auto-center and scale model nicely to fit viewport
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 2.4 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));
        setSceneObj(root);
      },
      undefined,
      () => {
        if (active) setSceneObj(null);
      }
    );
    return () => {
      active = false;
    };
  }, [dataUrl]);

  useFrame((_, delta) => {
    if (!groupRef.current || !autoRotate || reducedMotion) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * speed * 0.55;
  });

  if (!sceneObj) return null;
  return (
    <group ref={groupRef}>
      <primitive object={sceneObj} />
    </group>
  );
}

class Scene3DErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * Real-time Three.js / React Three Fiber 3D Studio Viewport.
 * Supports both built-in procedural 3D meshes and real uploaded Blender .glb/.gltf models.
 */
export const Interactive3DScene: React.FC<Interactive3DSceneProps> = ({
  preset = 'torus-knot',
  glbDataUrl,
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  wireframe = false,
  autoRotate = true,
  speed = 1.0,
  reducedMotion = false,
  className = 'h-72 w-full',
}) => {
  const webgl = useMemo(() => canUseWebGL(), []);

  const fallback = (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-white/15 p-6 text-center ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 30%, ${primaryColor}55, transparent 58%),
                     radial-gradient(circle at 75% 70%, ${secondaryColor}40, transparent 55%), #090b14`,
      }}
    >
      <Box className="mb-2 h-8 w-8 text-sky-300" />
      <div className="font-display text-sm font-bold text-white">3D 인터랙티브 프리뷰</div>
      <p className="mt-1 text-xs text-slate-300">WebGL 활성화 브라우저에서 360° 회전이 지원됩니다.</p>
    </div>
  );

  if (!webgl) return fallback;

  return (
    <div
      data-cursor-label="360° 회전"
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#070914] shadow-2xl ${className}`}
      style={{
        background: `radial-gradient(circle at 35% 30%, ${primaryColor}26, transparent 60%),
                     radial-gradient(circle at 75% 75%, ${secondaryColor}20, transparent 55%), #070914`,
      }}
    >
      <Scene3DErrorBoundary fallback={fallback}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.3, 4.1], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 5, 4]} intensity={2.2} color="#ffffff" />
          <pointLight position={[-4, -2, 3]} intensity={2.4} color={primaryColor} />
          <pointLight position={[3, 2, -3]} intensity={2.2} color={secondaryColor} />
          <Suspense fallback={null}>
            {preset === 'glb' && glbDataUrl ? (
              <LoadedGlbModel
                dataUrl={glbDataUrl}
                autoRotate={autoRotate}
                speed={speed}
                reducedMotion={reducedMotion}
              />
            ) : (
              <ProceduralMesh
                preset={preset}
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                wireframe={wireframe}
                autoRotate={autoRotate}
                speed={speed}
                reducedMotion={reducedMotion}
              />
            )}
            <ContactShadows position={[0, -1.7, 0]} opacity={0.45} scale={8} blur={2.4} />
          </Suspense>
          <OrbitControls enablePan={false} enableZoom minDistance={2.2} maxDistance={7} />
        </Canvas>
      </Scene3DErrorBoundary>

      <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-sky-200 backdrop-blur-md">
        <Rotate3D className="h-3 w-3" />
        <span>{preset === 'glb' && glbDataUrl ? 'Blender GLB 3D · 드래그 회전' : '3D 오브젝트 · 드래그 회전'}</span>
      </div>
    </div>
  );
};
