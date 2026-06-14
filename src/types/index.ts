export interface AncientCoord {
  mansion: string;
  degree: number;
  fraction: number;
  coordType: 'equatorial' | 'ecliptic';
}

export interface J2000Coord {
  ra: number;
  dec: number;
}

export interface PrecessionParams {
  obliquity: number;
  epochYear: number;
  longitudeOfPeriapsis: number;
}

export interface StarPoint {
  id: string;
  name: string;
  mansion: string;
  ancientCoord: AncientCoord;
  j2000Coord: J2000Coord | null;
  constellationGroup: string;
}

export interface ModernStar {
  id: string;
  hipId: number;
  name: string;
  commonName: string | null;
  j2000Coord: J2000Coord;
  magnitude: number;
  spectralType: string | null;
  bayerName: string | null;
  constellationIAU: string | null;
}

export interface MatchPair {
  id: string;
  ancientStarId: string;
  modernStarId: string;
  angularDistanceDeg: number;
  raOffsetDeg: number;
  decOffsetDeg: number;
  confidence: number;
  matchedAt: number;
}

export interface MatchStatistics {
  totalAncient: number;
  totalModern: number;
  matchedCount: number;
  unmatchedAncient: number;
  unmatchedModern: number;
  avgAngularDistance: number;
  medianAngularDistance: number;
  maxAngularDistance: number;
  minAngularDistance: number;
  avgRaOffset: number;
  avgDecOffset: number;
  confidenceHistogram: Record<string, number>;
}

export interface MatchConfig {
  maxAngularDistanceDeg: number;
  minConfidence: number;
  enableSymmetricMatch: boolean;
  magnitudeWeight: number;
}

export interface ConversionLog {
  timestamp: number;
  input: AncientCoord;
  output: J2000Coord;
  params: PrecessionParams;
}

export interface AppConfig {
  precession: PrecessionParams;
  timezone: number;
  lastUpdated: number;
}

export type EventBusEvent =
  | { type: 'CONVERT_SINGLE'; payload: AncientCoord }
  | { type: 'CONVERT_BATCH'; payload: StarPoint[] }
  | { type: 'IMPORT_CSV'; payload: File }
  | { type: 'EXPORT_CSV' }
  | { type: 'EXPORT_JSON' }
  | { type: 'CONFIG_UPDATED'; payload: Partial<AppConfig> }
  | { type: 'CLEAR_LOGS' }
  | { type: 'STAR_HOVER'; payload: StarPoint | null }
  | { type: 'RUN_MATCH' }
  | { type: 'CLEAR_MATCHES' }
  | { type: 'MATCH_HOVER'; payload: MatchPair | null };

export const MANSIONS: string[] = [
  '角', '亢', '氐', '房', '心', '尾', '箕',
  '斗', '牛', '女', '虚', '危', '室', '壁',
  '奎', '娄', '胃', '昴', '毕', '觜', '参',
  '井', '鬼', '柳', '星', '张', '翼', '轸',
];

export const CONSTELLATION_COLORS: Record<string, string> = {
  '东方青龙': '#4fc3f7',
  '北方玄武': '#7e57c2',
  '西方白虎': '#ef5350',
  '南方朱雀': '#ffa726',
  '中官': '#66bb6a',
  '外官': '#78909c',
};

export const CONSTELLATION_GROUPS = [
  '东方青龙',
  '北方玄武',
  '西方白虎',
  '南方朱雀',
  '中官',
  '外官',
];

export const MODERN_STAR_COLOR = 0xffffff;
export const MATCH_LINE_COLOR = 0xffd54f;
export const MATCH_HIGHLIGHT_COLOR = 0xff7043;

export const DEFAULT_MATCH_CONFIG: MatchConfig = {
  maxAngularDistanceDeg: 5.0,
  minConfidence: 0.6,
  enableSymmetricMatch: true,
  magnitudeWeight: 0.3,
};
