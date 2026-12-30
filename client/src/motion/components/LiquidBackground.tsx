import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface LiquidBackgroundProps {
  primaryColor?: string;
  secondaryColor?: string;
  deepColor?: string;
  speed?: number;
  distortion?: number;
  reducedMotion?: boolean;
  className?: string;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform float uTime;
  uniform float uDistortion;
  uniform vec2 uMouse;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorDeep;
  varying vec2 vUv;

  float wave(vec2 p, float t) {
    return sin(p.x * 3.1 + t) * cos(p.y * 2.7 - t * 0.8) +
           0.5 * sin(p.x * 6.0 - t * 1.3 + p.y * 4.0);
  }

  void main() {
    vec2 uv = vUv;
    vec2 m = uMouse * 0.35;
    float t = uTime * 0.55;

    float w1 = wave(uv * (1.8 + uDistortion) + m, t);
    float w2 = wave(uv * (2.6 + uDistortion) - m * 0.7, t * 1.2 + 1.5);
    float blend = smoothstep(-1.1, 1.2, w1 * 0.6 + w2 * 0.4);

    vec3 col = mix(uColorDeep, uColorPrimary, blend * 0.72);
    float highlight = smoothstep(0.25, 1.2, w2) * 0.65;
    col = mix(col, uColorSecondary, highlight);

    float dist = length(uv - (0.5 + uMouse * 0.18));
    float vignette = smoothstep(1.15, 0.18, dist);
    col *= (0.45 + 0.55 * vignette);

    gl_FragColor = vec4(col, 0.92);
  }
`;

function LiquidShaderPlane({
  primaryColor,
  secondaryColor,
  deepColor,
  speed,
  distortion,
  reducedMotion,
  mouseRef,
}: {
  primaryColor: string;
  secondaryColor: string;
  deepColor: string;
  speed: number;
  distortion: number;
  reducedMotion: boolean;
  mouseRef: React.MutableRefObject<[number, number]>;
}) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistortion: { value: distortion },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorPrimary: { value: new THREE.Color(primaryColor) },
      uColorSecondary: { value: new THREE.Color(secondaryColor) },
      uColorDeep: { value: new THREE.Color(deepColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uColorPrimary.value.set(primaryColor);
    matRef.current.uniforms.uColorSecondary.value.set(secondaryColor);
    matRef.current.uniforms.uColorDeep.value.set(deepColor);
    matRef.current.uniforms.uDistortion.value = distortion;
  }, [primaryColor, secondaryColor, deepColor, distortion]);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    if (!reducedMotion) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05) * speed;
    }
    const targetX = mouseRef.current[0];
    const targetY = mouseRef.current[1];
    const curr = matRef.current.uniforms.uMouse.value as THREE.Vector2;
    curr.x += (targetX - curr.x) * 0.08;
    curr.y += (targetY - curr.y) * 0.08;
  });

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}

class WebGLErrorBoundary extends Component<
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

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Motion #22: Liquid Background
 * Powered by Three.js + React Three Fiber custom GLSL shader with graceful CSS Aurora fallback.
 */
export const LiquidBackground: React.FC<LiquidBackgroundProps> = ({
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  deepColor = '#0c081c',
  speed = 1.0,
  distortion = 0.55,
  reducedMotion = false,
  className = '',
}) => {
  const [webglReady, setWebglReady] = useState(false);
  const mouseRef = useRef<[number, number]>([0, 0]);

  useEffect(() => {
    setWebglReady(detectWebGL());
  }, []);

  const fallbackGradient = (
    <div
      className="absolute inset-0 transition-opacity duration-700"
      style={{
        background: `radial-gradient(circle at 24% 22%, ${primaryColor}55, transparent 55%),
                     radial-gradient(circle at 76% 68%, ${secondaryColor}44, transparent 52%),
                     linear-gradient(145deg, ${deepColor} 0%, #06070c 100%)`,
      }}
    />
  );

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseRef.current = [
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -(((e.clientY - rect.top) / rect.height) * 2 - 1),
        ];
      }}
      aria-hidden="true"
    >
      {webglReady && !reducedMotion ? (
        <WebGLErrorBoundary fallback={fallbackGradient}>
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
            style={{ width: '100%', height: '100%' }}
          >
            <LiquidShaderPlane
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              deepColor={deepColor}
              speed={speed}
              distortion={distortion}
              reducedMotion={reducedMotion}
              mouseRef={mouseRef}
            />
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        fallbackGradient
      )}
    </div>
  );
};
