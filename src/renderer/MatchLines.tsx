import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { useAppStore } from '@/store/useAppStore';
import { SPHERE_RADIUS, MATCH_LINE_HEX } from '@/renderer/materials';
import type { StarPoint, ModernStar } from '@/types';

const DEG_TO_RAD = Math.PI / 180;

function coordToCartesian(ra: number, dec: number): [number, number, number] {
  const raR = ra * DEG_TO_RAD;
  const decR = dec * DEG_TO_RAD;
  const cosDec = Math.cos(decR);
  return [
    SPHERE_RADIUS * cosDec * Math.cos(raR),
    SPHERE_RADIUS * Math.sin(decR),
    -SPHERE_RADIUS * cosDec * Math.sin(raR),
  ];
}

interface LineData {
  key: string;
  points: [[number, number, number], [number, number, number]];
  opacity: number;
}

export function MatchLines() {
  const pairs = useAppStore((s) => s.matchPairs);
  const showLines = useAppStore((s) => s.showMatchLines);
  const ancientStars = useAppStore((s) => s.stars);
  const modernStars = useAppStore((s) => s.modernStars);
  const hoveredMatch = useAppStore((s) => s.hoveredMatch);

  const ancientMap = useMemo(() => {
    const m = new Map<string, StarPoint>();
    ancientStars.forEach((s) => m.set(s.id, s));
    return m;
  }, [ancientStars]);

  const modernMap = useMemo(() => {
    const m = new Map<string, ModernStar>();
    modernStars.forEach((s) => m.set(s.id, s));
    return m;
  }, [modernStars]);

  const lines: LineData[] = useMemo(() => {
    const result: LineData[] = [];
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i];
      const ancient = ancientMap.get(pair.ancientStarId);
      const modern = modernMap.get(pair.modernStarId);
      if (!ancient?.j2000Coord || !modern) continue;

      const p1 = coordToCartesian(ancient.j2000Coord.ra, ancient.j2000Coord.dec);
      const p2 = coordToCartesian(modern.j2000Coord.ra, modern.j2000Coord.dec);
      const isHovered = hoveredMatch?.id === pair.id;
      result.push({
        key: pair.id,
        points: [p1, p2],
        opacity: isHovered ? 1.0 : 0.25 + pair.confidence * 0.5,
      });
    }
    return result;
  }, [pairs, ancientMap, modernMap, hoveredMatch]);

  if (!showLines || lines.length === 0) return null;

  return (
    <group>
      {lines.map((line) => (
        <Line
          key={line.key}
          points={line.points}
          color={MATCH_LINE_HEX}
          lineWidth={1.2}
          transparent
          opacity={line.opacity}
        />
      ))}
    </group>
  );
}
