import { saveAs } from 'file-saver';
import type { ConversionLog, StarPoint } from '@/types';

export function exportAsCsv(logs: ConversionLog[]): void {
  const header = 'timestamp,input_mansion,input_degree,input_fraction,input_coordType,output_ra,output_dec,param_obliquity,param_epochYear';
  const rows = logs.map((log) =>
    [
      new Date(log.timestamp).toISOString(),
      log.input.mansion,
      log.input.degree,
      log.input.fraction,
      log.input.coordType,
      log.output.ra,
      log.output.dec,
      log.params.obliquity,
      log.params.epochYear,
    ].join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  saveAs(blob, `astro-conversion-${Date.now()}.csv`);
}

export function exportAsJson(stars: StarPoint[], logs: ConversionLog[]): void {
  const data = {
    exportedAt: new Date().toISOString(),
    starCount: stars.length,
    stars: stars.map((s) => ({
      id: s.id,
      name: s.name,
      mansion: s.mansion,
      constellationGroup: s.constellationGroup,
      ancientCoord: s.ancientCoord,
      j2000Coord: s.j2000Coord,
    })),
    logs: logs.map((l) => ({
      timestamp: new Date(l.timestamp).toISOString(),
      input: l.input,
      output: l.output,
      params: l.params,
    })),
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  saveAs(blob, `astro-conversion-${Date.now()}.json`);
}
