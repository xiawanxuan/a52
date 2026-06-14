import { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';

export function FPSMonitor() {
  const [fps, setFps] = useState(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const rafRef = useRef<number>(0);

  useEffect(() => {
    let mounted = true;

    const tick = () => {
      if (!mounted) return;

      frameCountRef.current++;
      const now = performance.now();
      const elapsed = now - lastTimeRef.current;

      if (elapsed >= 500) {
        const currentFps = Math.round((frameCountRef.current * 1000) / elapsed);
        setFps(currentFps);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const getColor = () => {
    if (fps >= 55) return 'text-[#66bb6a]';
    if (fps >= 30) return 'text-[#ffa726]';
    return 'text-[#ef5350]';
  };

  return (
    <div className="flex items-center gap-1.5 bg-[#0a0e1a]/85 backdrop-blur-sm border border-[#1e3a5f]/30 rounded-lg px-2.5 py-1">
      <Activity size={12} className={getColor()} />
      <span className={`text-[11px] font-mono font-bold ${getColor()}`}>
        {fps} FPS
      </span>
    </div>
  );
}
