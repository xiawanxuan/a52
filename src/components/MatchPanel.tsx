import { useCallback, useState } from 'react';
import { ChevronDown, ChevronRight, Link2, Eraser, Eye, EyeOff, Database, Target } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export function MatchPanel() {
  const [open, setOpen] = useState(true);

  const matchConfig = useAppStore((s) => s.matchConfig);
  const matchStats = useAppStore((s) => s.matchStats);
  const matchPairs = useAppStore((s) => s.matchPairs);
  const showModern = useAppStore((s) => s.showModernStars);
  const showLines = useAppStore((s) => s.showMatchLines);
  const modernStars = useAppStore((s) => s.modernStars);
  const setMatchConfig = useAppStore((s) => s.setMatchConfig);
  const runMatch = useAppStore((s) => s.runMatch);
  const clearMatches = useAppStore((s) => s.clearMatches);
  const setShowModern = useAppStore((s) => s.setShowModernStars);
  const setShowLines = useAppStore((s) => s.setShowMatchLines);
  const setModernStars = useAppStore((s) => s.setModernStars);

  const handleRunMatch = useCallback(() => {
    runMatch();
  }, [runMatch]);

  const handleLoad600 = useCallback(() => {
    import('@/data/modernCatalog').then((m) => {
      setModernStars(m.generateModernCatalog(600));
    });
  }, [setModernStars]);

  const handleLoadBuiltIn = useCallback(() => {
    import('@/data/modernCatalog').then((m) => {
      setModernStars(m.BUILT_IN_MODERN_STARS);
    });
  }, [setModernStars]);

  const matchRate = matchStats
    ? matchStats.totalAncient > 0
      ? Math.round((matchStats.matchedCount / matchStats.totalAncient) * 100)
      : 0
    : 0;

  return (
    <div className="border-t border-[#1e3a5f]/20 pt-3">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-0 pb-2 text-[#d4a84b] text-xs font-bold hover:text-[#d4a84b]/80 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <Link2 size={12} className="text-[#ffd54f]" />
          古今星点匹配
        </span>
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>

      {open && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleRunMatch}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-[11px] bg-[#ffd54f]/20 text-[#ffd54f] border border-[#ffd54f]/30 hover:bg-[#ffd54f]/30 transition-colors font-bold"
            >
              <Target size={11} />
              运行匹配
            </button>
            <button
              onClick={clearMatches}
              disabled={matchPairs.length === 0}
              className="flex items-center justify-center gap-1 px-2 py-1.5 rounded text-[11px] bg-[#ef5350]/20 text-[#ef5350] border border-[#ef5350]/30 hover:bg-[#ef5350]/30 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Eraser size={11} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setShowModern(!showModern)}
              className={`flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[10px] border transition-colors ${
                showModern
                  ? 'bg-[#4fc3f7]/20 text-[#4fc3f7] border-[#4fc3f7]/30'
                  : 'bg-[#1e3a5f]/20 text-[#78909c] border-[#1e3a5f]/30'
              }`}
            >
              {showModern ? <Eye size={9} /> : <EyeOff size={9} />}
              现代星
            </button>
            <button
              onClick={() => setShowLines(!showLines)}
              className={`flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[10px] border transition-colors ${
                showLines
                  ? 'bg-[#ffd54f]/20 text-[#ffd54f] border-[#ffd54f]/30'
                  : 'bg-[#1e3a5f]/20 text-[#78909c] border-[#1e3a5f]/30'
              }`}
            >
              {showLines ? <Eye size={9} /> : <EyeOff size={9} />}
              连线
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={handleLoadBuiltIn}
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[9px] bg-[#6b4c9a]/20 text-[#7e57c2] border border-[#6b4c9a]/30 hover:bg-[#6b4c9a]/30 transition-colors"
            >
              <Database size={9} />
              28宿标准
            </button>
            <button
              onClick={handleLoad600}
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded text-[9px] bg-[#66bb6a]/20 text-[#66bb6a] border border-[#66bb6a]/30 hover:bg-[#66bb6a]/30 transition-colors"
            >
              <Database size={9} />
              600亮星
            </button>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#1e3a5f]/15">
            <label className="block">
              <span className="text-[#78909c] text-[9px]">最大匹配角距 (°)</span>
              <input
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={matchConfig.maxAngularDistanceDeg}
                onChange={(e) => setMatchConfig({ maxAngularDistanceDeg: parseFloat(e.target.value) || 1 })}
                className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-[10px] focus:border-[#ffd54f] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-[#78909c] text-[9px]">最小置信度</span>
              <input
                type="number"
                min="0"
                max="1"
                step="0.05"
                value={matchConfig.minConfidence}
                onChange={(e) => setMatchConfig({ minConfidence: parseFloat(e.target.value) || 0 })}
                className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-[10px] focus:border-[#ffd54f] focus:outline-none"
              />
            </label>
          </div>

          {matchStats && matchPairs.length > 0 && (
            <div className="bg-[#0a0e1a] border border-[#ffd54f]/20 rounded p-2 space-y-1 mt-1">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-[#78909c]">匹配率</span>
                <span className="text-[11px] font-bold text-[#ffd54f] font-mono">{matchRate}%</span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[9px]">
                <span className="text-[#78909c]">配对:</span>
                <span className="text-[#ffd54f] font-mono text-right">{matchStats.matchedCount}</span>
                <span className="text-[#78909c]">未配古星:</span>
                <span className="text-[#ef5350] font-mono text-right">{matchStats.unmatchedAncient}</span>
                <span className="text-[#78909c]">平均角距:</span>
                <span className="text-[#ffa726] font-mono text-right">{matchStats.avgAngularDistance.toFixed(3)}°</span>
                <span className="text-[#78909c]">中位角距:</span>
                <span className="text-[#4fc3f7] font-mono text-right">{matchStats.medianAngularDistance.toFixed(3)}°</span>
                <span className="text-[#78909c]">RA偏移:</span>
                <span className="text-[#4fc3f7] font-mono text-right">{matchStats.avgRaOffset.toFixed(3)}°</span>
                <span className="text-[#78909c]">Dec偏移:</span>
                <span className="text-[#ffa726] font-mono text-right">{matchStats.avgDecOffset.toFixed(3)}°</span>
              </div>
              <div className="pt-1 border-t border-[#1e3a5f]/20">
                <span className="text-[9px] text-[#78909c] block mb-1">现代星库: {modernStars.length}</span>
              </div>
            </div>
          )}

          {matchPairs.length > 0 && (
            <div className="max-h-[90px] overflow-y-auto space-y-0.5 border-t border-[#1e3a5f]/15 pt-1 scrollbar-thin">
              {matchPairs.slice(0, 8).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-1.5 px-1 py-0.5 rounded text-[9px] hover:bg-[#1e3a5f]/15 transition-colors cursor-default font-mono"
                >
                  <span
                    className="px-1 rounded text-[8px] font-bold"
                    style={{
                      backgroundColor: p.confidence > 0.8 ? 'rgba(102,187,106,0.2)' : p.confidence > 0.6 ? 'rgba(255,167,38,0.2)' : 'rgba(239,83,80,0.2)',
                      color: p.confidence > 0.8 ? '#66bb6a' : p.confidence > 0.6 ? '#ffa726' : '#ef5350',
                    }}
                  >
                    {(p.confidence * 100).toFixed(0)}%
                  </span>
                  <span className="text-[#ef5350]">{p.angularDistanceDeg.toFixed(2)}°</span>
                </div>
              ))}
              {matchPairs.length > 8 && (
                <div className="text-[9px] text-[#78909c] text-center py-0.5">
                  ... 另有 {matchPairs.length - 8} 条
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
