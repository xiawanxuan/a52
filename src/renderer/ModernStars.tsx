import { useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import { SPHERE_RADIUS, STAR_SHADER_VERTEX, STAR_SHADER_FRAGMENT } from '@/renderer/materials';
import { getModernColor } from '@/renderer/materials';
import type { ModernStar } from '@/types';

const DEG_TO_RAD = Math.PI / 180;

function modernToCartesian(star: ModernStar): [number, number, number] {
  const ra = star.j2000Coord.ra * DEG_TO_RAD;
  const dec = star.j2000Coord.dec * DEG_TO_RAD;
  const cosDec = Math.cos(dec);
  return [
    SPHERE_RADIUS * cosDec * Math.cos(ra),
    SPHERE_RADIUS * Math.sin(dec),
    -SPHERE_RADIUS * cosDec * Math.sin(ra),
  ];
}

export function ModernStarPoints() {
  const modernStars = useAppStore((s) => s.modernStars);
  const showModern = useAppStore((s) => s.showModernStars);
  const matchedIds = useAppStore((s) => new Set(s.matchPairs.map((p) => p.modernStarId)));

  const geometryData = useMemo(() => {
    const count = modernStars.length;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const star = modernStars[i];
      const [x, y, z] = modernToCartesian(star);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const isMatched = matchedIds.has(star.id);
      const color = getModernColor(star.magnitude);
      if (isMatched) {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.84;
        colors[i * 3 + 2] = 0.31;
      } else {
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
      const baseSize = Math.max(0.6, 3.2 - star.magnitude * 0.3);
      sizes[i] = isMatched ? baseSize * 1.6 : baseSize;
    }

    return { positions, colors, sizes, count };
  }, [modernStars, matchedIds]);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STAR_SHADER_VERTEX,
        fragmentShader: STAR_SHADER_FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  if (!showModern || geometryData.count === 0) return null;

  return (
    <points material={shaderMaterial} frustumCulled={false}>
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
