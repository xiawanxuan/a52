import { CelestialSphere } from '@/renderer/CelestialSphere';
import { ConfigPanel } from '@/components/ConfigPanel';
import { ImportPanel } from '@/components/ImportPanel';
import { LogPanel } from '@/components/LogPanel';
import { CONSTELLATION_COLORS } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { convertAncientToJ2000 } from '@/engine/coordEngine';
import { useCallback } from 'react';
import type { ConversionLog } from '@/types';

function ConstellationLegend() {
  return (
    <div className="absolute bottom-3 left-3 bg-[#0a0e1a]/85 backdrop-blur-sm border border-[#1e3a5f]/30 rounded-lg px-3 py-2">
      <div className="text-[#78909c] text-[9px] mb-1">古星官分组</div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5">
        {Object.entries(CONSTELLATION_COLORS).map(([group, color]) => (
          <div key={group} className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-[10px] text-[#e8e8f0]/70">{group}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ConvertAllButton() {
  const stars = useAppStore((s) => s.stars);
  const config = useAppStore((s) => s.config);
  const setStars = useAppStore((s) => s.setStars);
  const addLog = useAppStore((s) => s.addLog);

  const handleConvertAll = useCallback(() => {
    const converted = stars.map((star) => {
      const j2000 = convertAncientToJ2000(star.ancientCoord, config.precession);
      const log: ConversionLog = {
        timestamp: Date.now(),
        input: star.ancientCoord,
        output: j2000,
        params: config.precession,
      };
      addLog(log);
      return { ...star, j2000Coord: j2000 };
    });
    setStars(converted);
  }, [stars, config.precession, setStars, addLog]);

  const unconvertedCount = stars.filter((s) => s.j2000Coord === null).length;

  if (unconvertedCount === 0) return null;

  return (
    <button
      onClick={handleConvertAll}
      className="absolute top-3 right-3 px-4 py-2 rounded-lg text-xs font-bold bg-[#d4a84b]/20 text-[#d4a84b] border border-[#d4a84b]/40 hover:bg-[#d4a84b]/30 transition-all shadow-lg shadow-[#d4a84b]/10 animate-pulse"
    >
      一键换算全部 ({unconvertedCount})
    </button>
  );
}

export default function App() {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0e1a] overflow-hidden">
      <div className="flex flex-1 min-h-0">
        <div className="flex flex-col shrink-0">
          <ConfigPanel />
          <ImportPanel />
        </div>
        <div className="flex-1 relative">
          <CelestialSphere />
          <ConstellationLegend />
          <ConvertAllButton />
        </div>
      </div>
      <LogPanel />
    </div>
  );
}
