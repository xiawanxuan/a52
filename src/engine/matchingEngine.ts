import type {
  StarPoint,
  ModernStar,
  J2000Coord,
  MatchPair,
  MatchStatistics,
  MatchConfig,
} from '@/types';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function angularDistance(a: J2000Coord, b: J2000Coord): number {
  const ra1 = a.ra * DEG_TO_RAD;
  const dec1 = a.dec * DEG_TO_RAD;
  const ra2 = b.ra * DEG_TO_RAD;
  const dec2 = b.dec * DEG_TO_RAD;

  const sinDec1 = Math.sin(dec1);
  const sinDec2 = Math.sin(dec2);
  const cosDec1 = Math.cos(dec1);
  const cosDec2 = Math.cos(dec2);
  const cosDeltaRa = Math.cos(ra2 - ra1);

  const cosTheta = sinDec1 * sinDec2 + cosDec1 * cosDec2 * cosDeltaRa;
  const theta = Math.acos(Math.max(-1, Math.min(1, cosTheta)));
  return theta * RAD_TO_DEG;
}

export function calculateConfidence(
  distanceDeg: number, maxDistanceDeg: number, magnitudeDiff: number, magnitudeWeight: number): number {
  const distanceScore = Math.max(0, 1 - distanceDeg / maxDistanceDeg);
  const magScore = Math.max(0, 1 - Math.min(magnitudeDiff / 6, 1));
  const baseScore = distanceScore * (1 - magnitudeWeight) + magScore * magnitudeWeight;
  return Math.round(baseScore * 10000) / 10000;
}

export interface MatchCandidate {
  modernStar: ModernStar;
  distance: number;
  confidence: number;
}

export function findNearestModern(
  ancient: StarPoint,
  modernCatalog: ModernStar[],
  config: MatchConfig
): MatchCandidate | null {
  if (!ancient.j2000Coord) return null;

  let best: MatchCandidate | null = null;
  let bestDistance = Infinity;

  for (let i = 0; i < modernCatalog.length; i++) {
    const modern = modernCatalog[i];
    const dist = angularDistance(ancient.j2000Coord, modern.j2000Coord);
    if (dist <= config.maxAngularDistanceDeg && dist < bestDistance) {
      const magDiff = Math.abs(modern.magnitude - (ancient.constellationGroup === '中官' ? 2 : 3));
      const confidence = calculateConfidence(dist, config.maxAngularDistanceDeg, magDiff, config.magnitudeWeight);
      if (confidence >= config.minConfidence) {
        best = { modernStar: modern, distance: dist, confidence };
        bestDistance = dist;
      }
    }
  }

  return best;
}

export function findNearestAncient(
  modern: ModernStar,
  ancientStars: StarPoint[],
  config: MatchConfig
): { ancientStar: StarPoint; distance: number; confidence: number } | null {
  let best: { ancientStar: StarPoint; distance: number; confidence: number } | null = null;
  let bestDistance = Infinity;

  for (let i = 0; i < ancientStars.length; i++) {
    const ancient = ancientStars[i];
    if (!ancient.j2000Coord) continue;
    const dist = angularDistance(modern.j2000Coord, ancient.j2000Coord);
    if (dist <= config.maxAngularDistanceDeg && dist < bestDistance) {
      const magDiff = Math.abs(modern.magnitude - (ancient.constellationGroup === '中官' ? 2 : 3));
      const confidence = calculateConfidence(dist, config.maxAngularDistanceDeg, magDiff, config.magnitudeWeight);
      if (confidence >= config.minConfidence) {
        best = { ancientStar: ancient, distance: dist, confidence };
        bestDistance = dist;
      }
    }
  }

  return best;
}

export function runMatching(
  ancientStars: StarPoint[],
  modernCatalog: ModernStar[],
  config: MatchConfig
): MatchPair[] {
  const convertedAncients = ancientStars.filter((s) => s.j2000Coord !== null);
  const pairs: MatchPair[] = [];
  const matchedModernIds = new Set<string>();
  const matchedAncientIds = new Set<string>();

  const now = Date.now();

  for (let i = 0; i < convertedAncients.length; i++) {
    const ancient = convertedAncients[i];
    const candidate = findNearestModern(ancient, modernCatalog, config);

    if (!candidate) continue;
    if (matchedAncientIds.has(ancient.id)) continue;

    if (config.enableSymmetricMatch) {
      const reverse = findNearestAncient(candidate.modernStar, convertedAncients, config);
      if (!reverse || reverse.ancientStar.id !== ancient.id) continue;
    }

    if (matchedModernIds.has(candidate.modernStar.id)) continue;

    const raOffset = candidate.modernStar.j2000Coord.ra - ancient.j2000Coord!.ra;
    const decOffset = candidate.modernStar.j2000Coord.dec - ancient.j2000Coord!.dec;

    pairs.push({
      id: `match-${ancient.id}-${candidate.modernStar.id}`,
      ancientStarId: ancient.id,
      modernStarId: candidate.modernStar.id,
      angularDistanceDeg: candidate.distance,
      raOffsetDeg: raOffset,
      decOffsetDeg: decOffset,
      confidence: candidate.confidence,
      matchedAt: now,
    });

    matchedAncientIds.add(ancient.id);
    matchedModernIds.add(candidate.modernStar.id);
  }

  return pairs;
}

function median(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeMatchStatistics(
  ancientStars: StarPoint[],
  modernCatalog: ModernStar[],
  pairs: MatchPair[]
): MatchStatistics {
  const distances = pairs.map((p) => p.angularDistanceDeg);
  const raOffsets = pairs.map((p) => p.raOffsetDeg);
  const decOffsets = pairs.map((p) => p.decOffsetDeg);

  const matchedAncientIds = new Set(pairs.map((p) => p.ancientStarId));
  const matchedModernIds = new Set(pairs.map((p) => p.modernStarId));

  const histogram: Record<string, number> = {
    '0.0-0.2': 0, '0.2-0.4': 0, '0.4-0.6': 0, '0.6-0.8': 0, '0.8-1.0': 0,
  };
  for (const p of pairs) {
    const bucket = Math.min(Math.floor(p.confidence * 5) / 5, 1);
    const key = `${bucket.toFixed(1)}-${Math.min(bucket + 0.2, 1).toFixed(1)}`;
    histogram[key] = (histogram[key] || 0) + 1;
  }

  return {
    totalAncient: ancientStars.length,
    totalModern: modernCatalog.length,
    matchedCount: pairs.length,
    unmatchedAncient: ancientStars.length - matchedAncientIds.size,
    unmatchedModern: modernCatalog.length - matchedModernIds.size,
    avgAngularDistance: distances.length ? distances.reduce((a, b) => a + b, 0) / distances.length : 0,
    medianAngularDistance: median(distances),
    maxAngularDistance: distances.length ? Math.max(...distances) : 0,
    minAngularDistance: distances.length ? Math.min(...distances) : 0,
    avgRaOffset: raOffsets.length ? raOffsets.reduce((a, b) => a + b, 0) / raOffsets.length : 0,
    avgDecOffset: decOffsets.length ? decOffsets.reduce((a, b) => a + b, 0) / decOffsets.length : 0,
    confidenceHistogram: histogram,
  };
}
