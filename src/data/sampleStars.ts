import type { StarPoint, AncientCoord } from '@/types';

const MANSION_NAMES = [
  '角', '亢', '氐', '房', '心', '尾', '箕',
  '斗', '牛', '女', '虚', '危', '室', '壁',
  '奎', '娄', '胃', '昴', '毕', '觜', '参',
  '井', '鬼', '柳', '星', '张', '翼', '轸',
];

const GROUP_NAMES = ['东方青龙', '北方玄武', '西方白虎', '南方朱雀', '中官', '外官'];

function makeStar(
  index: number,
  mansionIdx: number,
  groupIdx: number,
  coordType: 'equatorial' | 'ecliptic'
): StarPoint {
  const coord: AncientCoord = {
    mansion: MANSION_NAMES[mansionIdx % 28],
    degree: Math.floor(Math.random() * 12),
    fraction: Math.floor(Math.random() * 100),
    coordType,
  };
  return {
    id: `sample-${index}`,
    name: `${coord.mansion}宿${coord.degree}度${coord.fraction}分`,
    mansion: coord.mansion,
    ancientCoord: coord,
    j2000Coord: null,
    constellationGroup: GROUP_NAMES[groupIdx % 6],
  };
}

export function generateSampleStars(count: number = 500): StarPoint[] {
  const stars: StarPoint[] = [];
  for (let i = 0; i < count; i++) {
    const mansionIdx = i % 28;
    const groupIdx = Math.floor(mansionIdx / 7);
    const coordType = i % 5 === 0 ? 'ecliptic' : 'equatorial';
    stars.push(makeStar(i, mansionIdx, groupIdx, coordType));
  }
  return stars;
}

export const BUILT_IN_STARS: StarPoint[] = [
  { id: 's-1', name: '角宿一', mansion: '角', ancientCoord: { mansion: '角', degree: 0, fraction: 0, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-2', name: '亢宿一', mansion: '亢', ancientCoord: { mansion: '亢', degree: 2, fraction: 30, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-3', name: '氐宿一', mansion: '氐', ancientCoord: { mansion: '氐', degree: 1, fraction: 50, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-4', name: '房宿一', mansion: '房', ancientCoord: { mansion: '房', degree: 3, fraction: 10, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-5', name: '心宿一', mansion: '心', ancientCoord: { mansion: '心', degree: 0, fraction: 75, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-6', name: '尾宿一', mansion: '尾', ancientCoord: { mansion: '尾', degree: 5, fraction: 20, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-7', name: '箕宿一', mansion: '箕', ancientCoord: { mansion: '箕', degree: 1, fraction: 40, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '东方青龙' },
  { id: 's-8', name: '斗宿一', mansion: '斗', ancientCoord: { mansion: '斗', degree: 4, fraction: 60, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-9', name: '牛宿一', mansion: '牛', ancientCoord: { mansion: '牛', degree: 2, fraction: 15, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-10', name: '女宿一', mansion: '女', ancientCoord: { mansion: '女', degree: 0, fraction: 90, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-11', name: '虚宿一', mansion: '虚', ancientCoord: { mansion: '虚', degree: 3, fraction: 35, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-12', name: '危宿一', mansion: '危', ancientCoord: { mansion: '危', degree: 1, fraction: 80, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-13', name: '室宿一', mansion: '室', ancientCoord: { mansion: '室', degree: 6, fraction: 45, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-14', name: '壁宿一', mansion: '壁', ancientCoord: { mansion: '壁', degree: 2, fraction: 70, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '北方玄武' },
  { id: 's-15', name: '奎宿一', mansion: '奎', ancientCoord: { mansion: '奎', degree: 4, fraction: 25, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-16', name: '娄宿一', mansion: '娄', ancientCoord: { mansion: '娄', degree: 1, fraction: 55, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-17', name: '胃宿一', mansion: '胃', ancientCoord: { mansion: '胃', degree: 3, fraction: 85, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-18', name: '昴宿一', mansion: '昴', ancientCoord: { mansion: '昴', degree: 0, fraction: 30, coordType: 'ecliptic' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-19', name: '毕宿一', mansion: '毕', ancientCoord: { mansion: '毕', degree: 5, fraction: 10, coordType: 'ecliptic' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-20', name: '觜宿一', mansion: '觜', ancientCoord: { mansion: '觜', degree: 1, fraction: 65, coordType: 'ecliptic' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-21', name: '参宿一', mansion: '参', ancientCoord: { mansion: '参', degree: 2, fraction: 40, coordType: 'ecliptic' }, j2000Coord: null, constellationGroup: '西方白虎' },
  { id: 's-22', name: '井宿一', mansion: '井', ancientCoord: { mansion: '井', degree: 7, fraction: 20, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-23', name: '鬼宿一', mansion: '鬼', ancientCoord: { mansion: '鬼', degree: 0, fraction: 95, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-24', name: '柳宿一', mansion: '柳', ancientCoord: { mansion: '柳', degree: 4, fraction: 50, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-25', name: '星宿一', mansion: '星', ancientCoord: { mansion: '星', degree: 2, fraction: 15, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-26', name: '张宿一', mansion: '张', ancientCoord: { mansion: '张', degree: 3, fraction: 75, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-27', name: '翼宿一', mansion: '翼', ancientCoord: { mansion: '翼', degree: 1, fraction: 30, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
  { id: 's-28', name: '轸宿一', mansion: '轸', ancientCoord: { mansion: '轸', degree: 5, fraction: 60, coordType: 'equatorial' }, j2000Coord: null, constellationGroup: '南方朱雀' },
];
