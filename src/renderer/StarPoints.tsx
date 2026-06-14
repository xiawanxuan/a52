import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import { getStarColor, SPHERE_RADIUS, STAR_SHADER_VERTEX, STAR_SHADER_FRAGMENT } from '@/renderer/materials';

const DEG_TO_RAD = Math.PI / 180;

export function StarPoints() {
  const pointsRef = useRef<THREE.Points>(null);
  const stars = useAppStore((s) => s.stars);
  const { gl } = useThree();

  useEffect(() => {
    if (gl) {
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    }
  }, [gl]);

  const geometryData = useMemo(() => {
    const count = stars.length;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const star = stars[i];
      const j2000 = star.j2000Coord;

      if (j2000) {
        const ra = j2000.ra * DEG_TO_RAD;
        const dec = j2000.dec * DEG_TO_RAD;
        const cosDec = Math.cos(dec);
        positions[i * 3] = SPHERE_RADIUS * cosDec * Math.cos(ra);
        positions[i * 3 + 1] = SPHERE_RADIUS * Math.sin(dec);
        positions[i * 3 + 2] = -SPHERE_RADIUS * cosDec * Math.sin(ra);
      } else {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const sinPhi = Math.sin(phi);
        positions[i * 3] = SPHERE_RADIUS * sinPhi * Math.cos(theta);
        positions[i * 3 + 1] = SPHERE_RADIUS * Math.cos(phi);
        positions[i * 3 + 2] = SPHERE_RADIUS * sinPhi * Math.sin(theta);
      }

      const color = getStarColor(star.constellationGroup);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      sizes[i] = 2.5 + Math.random() * 2.0;
    }

    return { positions, colors, sizes, count };
  }, [stars]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: STAR_SHADER_VERTEX,
      fragmentShader: STAR_SHADER_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      const mat = pointsRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value += delta;
    }
  });

  if (geometryData.count === 0) return null;

  return (
    <points ref={pointsRef} material={shaderMaterial} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[geometryData.positions, 3]}
          count={geometryData.count}
          array={geometryData.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aColor"
          args={[geometryData.colors, 3]}
          count={geometryData.count}
          array={geometryData.colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          args={[geometryData.sizes, 1]}
          count={geometryData.count}
          array={geometryData.sizes}
          itemSize={1}
        />
      </bufferGeometry>
    </points>
  );
}
