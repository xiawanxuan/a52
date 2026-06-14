import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { SPHERE_RADIUS, EQUATORIAL_COLOR, ECLIPTIC_COLOR, GRID_COLOR } from '@/renderer/materials';

const DEG_TO_RAD = Math.PI / 180;
const SEGMENTS = 128;

function createCirclePoints(radius: number, tiltDeg: number = 0): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  const tilt = tiltDeg * DEG_TO_RAD;
  for (let i = 0; i <= SEGMENTS; i++) {
    const angle = (i / SEGMENTS) * Math.PI * 2;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(tilt) * Math.sin(angle);
    const z = -radius * Math.cos(tilt) * Math.sin(angle);
    points.push([x, y, z]);
  }
  return points;
}

function createMeridianPoints(
  radius: number,
  raDeg: number
): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  const ra = raDeg * DEG_TO_RAD;
  for (let i = 0; i <= SEGMENTS; i++) {
    const dec = (i / SEGMENTS) * Math.PI - Math.PI / 2;
    const x = radius * Math.cos(dec) * Math.cos(ra);
    const y = radius * Math.sin(dec);
    const z = -radius * Math.cos(dec) * Math.sin(ra);
    points.push([x, y, z]);
  }
  return points;
}

export function ReferenceLines() {
  const equatorialPoints = useMemo(() => createCirclePoints(SPHERE_RADIUS, 0), []);
  const eclipticPoints = useMemo(() => createCirclePoints(SPHERE_RADIUS, 23.44), []);

  const meridians = useMemo(() => {
    const lines: Array<{ key: string; points: Array<[number, number, number]> }> = [];
    for (let ra = 0; ra < 360; ra += 30) {
      lines.push({
        key: `meridian-${ra}`,
        points: createMeridianPoints(SPHERE_RADIUS, ra),
      });
    }
    return lines;
  }, []);

  const parallels = useMemo(() => {
    const lines: Array<{ key: string; points: Array<[number, number, number]> }> = [];
    for (let dec = -60; dec <= 60; dec += 30) {
      if (dec === 0) continue;
      const r = SPHERE_RADIUS * Math.cos(dec * DEG_TO_RAD);
      const y = SPHERE_RADIUS * Math.sin(dec * DEG_TO_RAD);
      const points: Array<[number, number, number]> = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const angle = (i / SEGMENTS) * Math.PI * 2;
        points.push([r * Math.cos(angle), y, -r * Math.sin(angle)]);
      }
      lines.push({ key: `parallel-${dec}`, points });
    }
    return lines;
  }, []);

  return (
    <group>
      <Line
        points={equatorialPoints}
        color={EQUATORIAL_COLOR}
        lineWidth={1.5}
        transparent
        opacity={0.6}
      />
      <Line
        points={eclipticPoints}
        color={ECLIPTIC_COLOR}
        lineWidth={1.5}
        transparent
        opacity={0.5}
      />
      {meridians.map((m) => (
        <Line
          key={m.key}
          points={m.points}
          color={GRID_COLOR}
          lineWidth={0.5}
          transparent
          opacity={0.2}
        />
      ))}
      {parallels.map((p) => (
        <Line
          key={p.key}
          points={p.points}
          color={GRID_COLOR}
          lineWidth={0.5}
          transparent
          opacity={0.15}
        />
      ))}
    </group>
  );
}
