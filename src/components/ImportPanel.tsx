import { useCallback, useRef } from 'react';
import { Upload, FileText, Database } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { parseCsvFile } from '@/parser/csvParser';
import { convertAncientToJ2000 } from '@/engine/coordEngine';
import { BUILT_IN_STARS, generateSampleStars } from '@/data/sampleStars';
import type { ConversionLog } from '@/types';

export function ImportPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const setStars = useAppStore((s) => s.setStars);
  const addLog = useAppStore((s) => s.addLog);
  const config = useAppStore((s) => s.config);

  const handleFileUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const stars = await parseCsvFile(file);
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
      } catch (err) {
        console.error('CSV 解析失败:', err);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    [config.precession, setStars, addLog]
  );

  const handleLoadBuiltIn = useCallback(() => {
    const converted = BUILT_IN_STARS.map((star) => {
      const j2000 = convertAncientToJ2000(star.ancientCoord, config.precession);
      addLog({
        timestamp: Date.now(),
        input: star.ancientCoord,
        output: j2000,
        params: config.precession,
      });
      return { ...star, j2000Coord: j2000 };
    });
    setStars(converted);
  }, [config.precession, setStars, addLog]);

  const handleLoadSample = useCallback(() => {
    const sampleStars = generateSampleStars(2000);
    const converted = sampleStars.map((star) => {
      const j2000 = convertAncientToJ2000(star.ancientCoord, config.precession);
      return { ...star, j2000Coord: j2000 };
    });
    setStars(converted);
  }, [config.precession, setStars]);

  return (
    <div className="flex flex-col gap-2 px-3 pb-3">
      <div className="border-t border-[#1e3a5f]/20 pt-3">
        <h3 className="text-[#d4a84b] text-xs font-bold mb-2">批量导入</h3>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded text-xs bg-[#1e3a5f]/30 text-[#4fc3f7] border border-[#1e3a5f]/40 hover:bg-[#1e3a5f]/50 transition-colors"
        >
          <Upload size={12} />
          上传 CSV 文件
        </button>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <button
            onClick={handleLoadBuiltIn}
            className="flex items-center justify-center gap-1 py-1.5 rounded text-[10px] bg-[#6b4c9a]/20 text-[#7e57c2] border border-[#6b4c9a]/30 hover:bg-[#6b4c9a]/30 transition-colors"
          >
            <FileText size={10} />
            内置星表
          </button>
          <button
            onClick={handleLoadSample}
            className="flex items-center justify-center gap-1 py-1.5 rounded text-[10px] bg-[#66bb6a]/20 text-[#66bb6a] border border-[#66bb6a]/30 hover:bg-[#66bb6a]/30 transition-colors"
          >
            <Database size={10} />
            2000 样本
          </button>
        </div>
        <p className="text-[#78909c] text-[9px] mt-1.5 leading-relaxed">
          CSV 格式: name, mansion, degree, fraction, coordType, constellationGroup
        </p>
      </div>
    </div>
  );
}
