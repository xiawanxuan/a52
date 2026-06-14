import { useState, useCallback } from 'react';
import { ChevronDown, ChevronRight, Settings, Clock, Save } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { MANSIONS } from '@/types';
import { MatchPanel } from './MatchPanel';

export function ConfigPanel() {
  const config = useAppStore((s) => s.config);
  const setPrecession = useAppStore((s) => s.setPrecession);
  const setConfig = useAppStore((s) => s.setConfig);
  const panelCollapsed = useAppStore((s) => s.panelCollapsed);
  const setPanelCollapsed = useAppStore((s) => s.setPanelCollapsed);

  const [mansion, setMansion] = useState('角');
  const [degree, setDegree] = useState(0);
  const [fraction, setFraction] = useState(0);
  const [coordType, setCoordType] = useState<'equatorial' | 'ecliptic'>('equatorial');

  const [precessionOpen, setPrecessionOpen] = useState(true);
  const [tzOpen, setTzOpen] = useState(false);

  const addStar = useAppStore((s) => s.addStar);
  const stars = useAppStore((s) => s.stars);

  const handleAddStar = useCallback(() => {
    addStar({
      id: `manual-${Date.now()}`,
      name: `${mansion}宿${degree}度${fraction}分`,
      mansion,
      ancientCoord: { mansion, degree, fraction, coordType },
      j2000Coord: null,
      constellationGroup: '外官',
    });
  }, [mansion, degree, fraction, coordType, addStar]);

  const cachedTime = config.lastUpdated
    ? new Date(config.lastUpdated).toLocaleTimeString('zh-CN')
    : '--';

  return (
    <div
      className={`h-full bg-[#0d1220] border-r border-[#1e3a5f]/40 flex flex-col transition-all duration-300 ${
        panelCollapsed ? 'w-10' : 'w-[280px]'
      }`}
    >
      <div className="flex items-center justify-between px-3 py-3 border-b border-[#1e3a5f]/30">
        {!panelCollapsed && (
          <h2 className="text-[#d4a84b] text-sm font-bold tracking-wider">
            参数配置
          </h2>
        )}
        <button
          onClick={() => setPanelCollapsed(!panelCollapsed)}
          className="text-[#78909c] hover:text-[#d4a84b] transition-colors"
        >
          {panelCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {!panelCollapsed && (
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3 scrollbar-thin">
          <div className="flex items-center gap-1.5 text-[#4fc3f7] text-xs">
            <Save size={12} />
            <span>已缓存: {cachedTime}</span>
          </div>

          <div className="bg-[#0a0e1a] rounded-lg border border-[#1e3a5f]/30 overflow-hidden">
            <button
              onClick={() => setPrecessionOpen(!precessionOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-[#e8e8f0] text-xs hover:bg-[#1e3a5f]/10 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Settings size={12} className="text-[#d4a84b]" />
                岁差参数
              </span>
              {precessionOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
            {precessionOpen && (
              <div className="px-3 pb-3 space-y-2">
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">黄赤交角 (°)</span>
                  <input
                    type="number"
                    step="0.0001"
                    value={config.precession.obliquity}
                    onChange={(e) => setPrecession({ obliquity: parseFloat(e.target.value) || 0 })}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">历元年份</span>
                  <input
                    type="number"
                    step="1"
                    value={config.precession.epochYear}
                    onChange={(e) => setPrecession({ epochYear: parseFloat(e.target.value) || 2000 })}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">近日点经度 (°)</span>
                  <input
                    type="number"
                    step="0.001"
                    value={config.precession.longitudeOfPeriapsis}
                    onChange={(e) => setPrecession({ longitudeOfPeriapsis: parseFloat(e.target.value) || 0 })}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="bg-[#0a0e1a] rounded-lg border border-[#1e3a5f]/30 overflow-hidden">
            <button
              onClick={() => setTzOpen(!tzOpen)}
              className="w-full flex items-center justify-between px-3 py-2 text-[#e8e8f0] text-xs hover:bg-[#1e3a5f]/10 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                <Clock size={12} className="text-[#d4a84b]" />
                时区设置
              </span>
              {tzOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
            {tzOpen && (
              <div className="px-3 pb-3">
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">UTC 偏移 (小时)</span>
                  <input
                    type="number"
                    step="1"
                    min="-12"
                    max="14"
                    value={config.timezone}
                    onChange={(e) => setConfig({ timezone: parseInt(e.target.value) || 0 })}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="border-t border-[#1e3a5f]/20 pt-3">
            <h3 className="text-[#d4a84b] text-xs font-bold mb-2">手动输入星点</h3>
            <div className="space-y-2">
              <label className="block">
                <span className="text-[#78909c] text-[10px]">宿名</span>
                <select
                  value={mansion}
                  onChange={(e) => setMansion(e.target.value)}
                  className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                >
                  {MANSIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}宿
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">度</span>
                  <input
                    type="number"
                    min="0"
                    max="14"
                    value={degree}
                    onChange={(e) => setDegree(parseInt(e.target.value) || 0)}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-[#78909c] text-[10px]">分</span>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={fraction}
                    onChange={(e) => setFraction(parseInt(e.target.value) || 0)}
                    className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-[#78909c] text-[10px]">坐标类型</span>
                <select
                  value={coordType}
                  onChange={(e) => setCoordType(e.target.value as 'equatorial' | 'ecliptic')}
                  className="w-full mt-0.5 bg-[#111827] border border-[#1e3a5f]/50 rounded px-2 py-1 text-[#e8e8f0] text-xs focus:border-[#d4a84b] focus:outline-none"
                >
                  <option value="equatorial">赤道坐标</option>
                  <option value="ecliptic">黄道坐标</option>
                </select>
              </label>
              <button
                onClick={handleAddStar}
                className="w-full py-1.5 rounded text-xs font-bold bg-[#d4a84b]/20 text-[#d4a84b] border border-[#d4a84b]/30 hover:bg-[#d4a84b]/30 transition-colors"
              >
                添加星点
              </button>
            </div>
          </div>

          <MatchPanel />

          <div className="text-[#78909c] text-[10px] pt-1">
            已加载 {stars.length} 个星点
          </div>
        </div>
      )}
    </div>
  );
}
