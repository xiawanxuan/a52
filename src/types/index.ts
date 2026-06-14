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
  | { type: 'STAR_HOVER'; payload: StarPoint | null };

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
