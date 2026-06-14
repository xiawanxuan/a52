import { useRef, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { StarPoints } from './StarPoints';
import { ReferenceLines } from './ReferenceLines';
import { ModernStarPoints } from './ModernStars';
import { MatchLines } from './MatchLines';
import { BG_COLOR, SPHERE_RADIUS } from './materials';
import { useAppStore } from '@/store/useAppStore';
import { FPSMonitor } from '@/components/FPSMonitor';

function PerformanceOptimizer() {
  const { gl, camera } = useThree();

  useMemo(() => {
    if (gl) {
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      gl.outputColorSpace = THREE.SRGBColorSpace;
      (gl as THREE.WebGLRenderer & { capabilities: { isWebGL2: boolean } });
    }
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = 55;
      camera.near = 10;
      camera.far = 5000;
      camera.updateProjectionMatrix();
    }
  }, [gl, camera]);

  return null;
}

function BackgroundStars() {
  const count = 2500;
  const data = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = SPHERE_RADIUS * (1.3 + Math.random() * 0.5);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
      const brightness = 0.15 + Math.random() * 0.35;
      colors[i * 3] = brightness;
      colors[i * 3 + 1] = brightness * 0.95;
      colors[i * 3 + 2] = brightness * 1.1;
    }
    return { positions, colors };
  }, []);

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[data.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.6}
        sizeAttenuation
        transparent
        opacity={0.5}
        vertexColors
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function AtmosphereGlow() {
  const meshRef = useRef<THREE.Mesh>(null);
  return (
    <mesh ref={meshRef} scale={1.015}>
      <sphereGeometry args={[SPHERE_RADIUS, 48, 24]} />
      <meshBasicMaterial
        color={0x1a2a4a}
        transparent
        opacity={0.035}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <PerformanceOptimizer />
      <ambientLight intensity={0.12} />
      <StarPoints />
      <ModernStarPoints />
      <ReferenceLines />
      <MatchLines />
      <BackgroundStars />
      <AtmosphereGlow />
      <OrbitControls
        enablePan={false}
        minDistance={180}
        maxDistance={1800}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
      />
    </>
  );
}

export function CelestialSphere() {
  const hoveredStar = useAppStore((s) => s.hoveredStar);
  const hoveredMatch = useAppStore((s) => s.hoveredMatch);
  const stars = useAppStore((s) => s.stars);
  const modernStars = useAppStore((s) => s.modernStars);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const convertedCount = stars.filter((s) => s.j2000Coord !== null).length;

  const modernMap = useMemo(() => {
    const m = new Map<string, typeof modernStars[number]>();
    modernStars.forEach((s) => m.set(s.id, s));
    return m;
  }, [modernStars]);

  const ancientMap = useMemo(() => {
    const m = new Map<string, typeof stars[number]>();
    stars.forEach((s) => m.set(s.id, s));
    return m;
  }, [stars]);

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [0, 200, 800], fov: 55, near: 10, far: 5000 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false,
        }}
        dpr={[1, 1.5]}
        style={{ background: `#${BG_COLOR.toString(16).padStart(6, '0')}` }}
        frameloop="always"
      >
        <Scene />
      </Canvas>
      <div className="absolute top-3 left-3 flex items-center gap-2 flex-wrap">
        <FPSMonitor />
        <div className="bg-[#0a0e1a]/85 backdrop-blur-sm border border-[#1e3a5f]/30 rounded-lg px-2.5 py-1 text-[11px] font-mono text-[#78909c]">
          {convertedCount}/{stars.length} 古星
        </div>
        <div className="bg-[#0a0e1a]/85 backdrop-blur-sm border border-[#1e3a5f]/30 rounded-lg px-2.5 py-1 text-[11px] font-mono text-[#4fc3f7]">
          {modernStars.length} 现代星
        </div>
        {matchPairs.length > 0 && (
          <div className="bg-[#0a0e1a]/85 backdrop-blur-sm border border-[#1e3a5f]/30 rounded-lg px-2.5 py-1 text-[11px] font-mono text-[#ffd54f]">
            {matchPairs.length} 匹配
          </div>
        )}
      </div>
      {hoveredStar && (
        <div className="absolute top-3 right-3 bg-[#0a0e1a]/90 backdrop-blur-sm border border-[#1e3a5f]/50 rounded-lg px-3 py-2 text-[#e8e8f0] text-sm pointer-events-none shadow-lg min-w-[180px]">
          <div className="font-bold text-[#d4a84b] tracking-wide">{hoveredStar.name}</div>
          <div className="text-xs text-[#78909c] mt-0.5">
            {hoveredStar.mansion}宿 · {hoveredStar.constellationGroup}
          </div>
          {hoveredStar.j2000Coord && (
            <div className="text-xs text-[#4fc3f7] mt-1 font-mono">
              RA: {hoveredStar.j2000Coord.ra.toFixed(4)}°
            </div>
          )}
          {hoveredStar.j2000Coord && (
            <div className="text-xs text-[#ffa726] font-mono">
              Dec: {hoveredStar.j2000Coord.dec.toFixed(4)}°
            </div>
          )}
        </div>
      )}
      {hoveredMatch && (() => {
        const ancient = ancientMap.get(hoveredMatch.ancientStarId);
        const modern = modernMap.get(hoveredMatch.modernStarId);
        if (!ancient || !modern) return null;
        return (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#0a0e1a]/95 backdrop-blur-sm border border-[#ffd54f]/40 rounded-lg px-4 py-3 text-[#e8e8f0] text-sm pointer-events-none shadow-xl min-w-[360px]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-[#ffd54f] tracking-wide">匹配对偏差</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ffd54f]/20 text-[#ffd54f] font-mono">
                {(hoveredMatch.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
              <div className="text-[#78909c]">古星:</div>
              <div className="text-[#d4a84b]">{ancient.name}</div>
              <div className="text-[#78909c]">现代星:</div>
              <div className="text-[#ffffff]">{modern.commonName || modern.bayerName || modern.name}</div>
              <div className="text-[#78909c]">角距离:</div>
              <div className="text-[#ef5350] font-mono">{hoveredMatch.angularDistanceDeg.toFixed(4)}°</div>
              <div className="text-[#78909c]">RA偏差:</div>
              <div className="text-[#4fc3f7] font-mono">
                {hoveredMatch.raOffsetDeg >= 0 ? '+' : ''}{hoveredMatch.raOffsetDeg.toFixed(4)}°
              </div>
              <div className="text-[#78909c]">Dec偏差:</div>
              <div className="text-[#ffa726] font-mono">
                {hoveredMatch.decOffsetDeg >= 0 ? '+' : ''}{hoveredMatch.decOffsetDeg.toFixed(4)}°
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
