import { useCallback } from 'react';
import { FileJson, FileSpreadsheet, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { exportAsCsv, exportAsJson } from '@/exporter/resultExporter';

export function LogPanel() {
  const logs = useAppStore((s) => s.logs);
  const stars = useAppStore((s) => s.stars);
  const clearLogs = useAppStore((s) => s.clearLogs);

  const handleExportCsv = useCallback(() => {
    if (logs.length === 0) return;
    exportAsCsv(logs);
  }, [logs]);

  const handleExportJson = useCallback(() => {
    exportAsJson(stars, logs);
  }, [stars, logs]);

  const convertedCount = stars.filter((s) => s.j2000Coord !== null).length;

  return (
    <div className="bg-[#0d1220] border-t border-[#1e3a5f]/40 flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1e3a5f]/20">
        <div className="flex items-center gap-3">
          <h3 className="text-[#d4a84b] text-xs font-bold">换算日志</h3>
          <span className="text-[#78909c] text-[10px]">
            {logs.length} 条记录 · {convertedCount}/{stars.length} 已换算
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-[#1e3a5f]/30 text-[#4fc3f7] border border-[#1e3a5f]/40 hover:bg-[#1e3a5f]/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet size={10} />
            CSV
          </button>
          <button
            onClick={handleExportJson}
            disabled={logs.length === 0}
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-[#6b4c9a]/30 text-[#7e57c2] border border-[#6b4c9a]/40 hover:bg-[#6b4c9a]/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <FileJson size={10} />
            JSON
          </button>
          <button
            onClick={clearLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-[#ef5350]/20 text-[#ef5350] border border-[#ef5350]/30 hover:bg-[#ef5350]/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Trash2 size={10} />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto px-4 py-1 max-h-[140px] scrollbar-thin font-mono text-[11px]">
        {logs.length === 0 && (
          <div className="text-[#78909c] py-3 text-center text-[10px]">
            暂无换算记录，请添加星点后进行换算
          </div>
        )}
        {logs.map((log, i) => (
          <div
            key={i}
            className="flex items-center gap-2 py-0.5 border-b border-[#1e3a5f]/10 last:border-0"
          >
            <span className="text-[#78909c] text-[9px] w-16 shrink-0">
              {new Date(log.timestamp).toLocaleTimeString('zh-CN')}
            </span>
            <span className="text-[#d4a84b] w-8 shrink-0">{log.input.mansion}宿</span>
            <span className="text-[#e8e8f0]">
              {log.input.degree}度{log.input.fraction}分
            </span>
            <span className="text-[#78909c]">→</span>
            <span className="text-[#4fc3f7]">
              RA {log.output.ra.toFixed(4)}°
            </span>
            <span className="text-[#ffa726]">
              Dec {log.output.dec.toFixed(4)}°
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
