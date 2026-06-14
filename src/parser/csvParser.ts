import Papa from 'papaparse';
import type { StarPoint, AncientCoord } from '@/types';

interface CsvRow {
  name: string;
  mansion: string;
  degree: string;
  fraction: string;
  coordType: string;
  constellationGroup: string;
}

export function parseCsvFile(file: File): Promise<StarPoint[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete(results) {
        const stars: StarPoint[] = results.data.map((row, index) => {
          const coord: AncientCoord = {
            mansion: row.mansion?.trim() || '角',
            degree: parseFloat(row.degree) || 0,
            fraction: parseFloat(row.fraction) || 0,
            coordType:
              row.coordType?.trim() === 'ecliptic' ? 'ecliptic' : 'equatorial',
          };
          return {
            id: `csv-${index}-${Date.now()}`,
            name: row.name?.trim() || `Star-${index}`,
            mansion: coord.mansion,
            ancientCoord: coord,
            j2000Coord: null,
            constellationGroup: row.constellationGroup?.trim() || '外官',
          };
        });
        resolve(stars);
      },
      error(err) {
        reject(err);
      },
    });
  });
}

export function generateSampleCsv(): string {
  const header = 'name,mansion,degree,fraction,coordType,constellationGroup';
  const rows = [
    '角宿一,角,0,0,equatorial,东方青龙',
    '亢宿一,亢,0,0,equatorial,东方青龙',
    '氐宿一,氐,0,0,equatorial,东方青龙',
    '房宿一,房,0,0,equatorial,东方青龙',
    '心宿一,心,0,0,equatorial,东方青龙',
    '尾宿一,尾,0,0,equatorial,东方青龙',
    '箕宿一,箕,0,0,equatorial,东方青龙',
    '斗宿一,斗,0,0,equatorial,北方玄武',
    '牛宿一,牛,0,0,equatorial,北方玄武',
    '女宿一,女,0,0,equatorial,北方玄武',
  ];
  return [header, ...rows].join('\n');
}
