import { CONSTELLATION_COLORS, MODERN_STAR_COLOR, MATCH_LINE_COLOR, MATCH_HIGHLIGHT_COLOR } from '@/types';
import * as THREE from 'three';

export const SPHERE_RADIUS = 500;

export const BG_COLOR = 0x0a0e1a;

export const GRID_COLOR = 0x1e3a5f;

export const EQUATORIAL_COLOR = 0x4fc3f7;

export const ECLIPTIC_COLOR = 0xffa726;

export const MODERN_COLOR_HEX = MODERN_STAR_COLOR;
export const MATCH_LINE_HEX = MATCH_LINE_COLOR;
export const MATCH_HIGHLIGHT_HEX = MATCH_HIGHLIGHT_COLOR;

export function getStarColor(group: string): THREE.Color {
  const hex = CONSTELLATION_COLORS[group] ?? '#78909c';
  return new THREE.Color(hex);
}

export function getModernColor(magnitude: number): THREE.Color {
  const c = new THREE.Color(MODERN_STAR_COLOR);
  const dim = Math.max(0.4, 1 - Math.max(0, magnitude) / 8);
  c.multiplyScalar(dim);
  return c;
}

export const STAR_SHADER_VERTEX = `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uTime;
  void main() {
    vColor = aColor;
    float pulse = 0.85 + 0.15 * sin(uTime * 2.0 + position.x * 0.01 + position.z * 0.01);
    vAlpha = pulse;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const STAR_SHADER_FRAGMENT = `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = exp(-d * 6.0);
    float core = exp(-d * 20.0);
    vec3 color = vColor * glow + vec3(1.0) * core * 0.5;
    float alpha = (glow * 0.6 + core * 0.4) * vAlpha;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const ATMOSPHERE_SHADER_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ATMOSPHERE_SHADER_FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
    gl_FragColor = vec4(0.12, 0.23, 0.37, 1.0) * intensity * 0.5;
  }
`;
