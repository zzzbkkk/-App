import { Wifi, Signal, BatteryCharging } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SimulatorHeader() {
  const [timeStr, setTimeStr] = useState('12:46');

  useEffect(() => {
    // Dynamic system clock mock (initialized with 12:46 because metadata indicates current local time is around 12:46Z, or we can just use native active clock!)
    const updateTime = () => {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${h}:${m}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex justify-between items-center px-6 pt-3 pb-2 text-xs font-semibold text-black bg-white select-none z-20 border-b border-gray-100/40" id="ios-status-bar">
      {/* Time */}
      <span className="font-mono text-[11px] font-black" id="ios-time">{timeStr}</span>
      
      {/* Notch indicator - very iOS! */}
      <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-20 h-4.5 bg-black rounded-b-xl z-30 flex items-center justify-center">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-900/60 mr-12"></span>
        <span className="w-2.5 h-0.5 rounded-full bg-slate-900/40"></span>
      </div>

      {/* Signal / Wifi / Battery */}
      <div className="flex items-center gap-1.5" id="ios-signals-battery">
        <Signal size={11} className="stroke-[3]" />
        <Wifi size={11} className="stroke-[3]" />
        <div className="flex items-center gap-0.5 bg-green-500/10 px-1 py-0.5 rounded-sm border border-green-500/20 text-green-700 text-[8px] font-mono font-extrabold">
          <span>100%</span>
          <BatteryCharging size={9} />
        </div>
      </div>
    </div>
  );
}
