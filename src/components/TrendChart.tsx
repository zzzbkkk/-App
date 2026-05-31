import { WorkoutLog } from '../types';
import { formatTime } from '../data';

interface TrendChartProps {
  logs: WorkoutLog[];
}

export default function TrendChart({ logs }: TrendChartProps) {
  // Sort by date and take the last 7 logs
  const last7Logs = [...logs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);

  // If we have fewer than 2 logs, let's pad them or display a supportive message
  const displayLogs = last7Logs.length > 0 ? last7Logs : [];

  // SVG dimensions
  const width = 500;
  const height = 180;
  const paddingX = 40;
  const paddingY = 30;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // Find max and min values to scale the chart
  const durations = displayLogs.map(l => l.duration);
  const maxVal = durations.length > 0 ? Math.max(...durations, 30) : 60; // default ceiling of 60s
  const minVal = durations.length > 0 ? Math.min(...durations, 0) : 0; // standard floor 0s
  
  const valRange = maxVal - minVal || 10;

  // Generate SVG coordinates for each point
  const points = displayLogs.map((log, index) => {
    const x = paddingX + (index * chartWidth) / Math.max(displayLogs.length - 1, 1);
    // Inverse Y as SVG goes 0 -> height downwards
    const relativeVal = (log.duration - minVal) / valRange;
    const y = height - paddingY - (relativeVal * chartHeight);
    return { x, y, duration: log.duration, date: log.date };
  });

  // SVG Path generator for line
  let linePath = '';
  let areaPath = '';
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // We can use rounded curves if we want cubic bezier or simple lines.
      // Simple lines with high contrast dots and shadow fit the minimalist Apple theme super well.
      linePath += ` L ${points[i].x} ${points[i].y}`;
    }

    // Area starts at (firstX, bottomY), goes to line vertices, then to (lastX, bottomY)
    areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
  }

  // Format date to MM-DD
  const formatDateLabel = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return `${parseInt(parts[1])}.${parseInt(parts[2])}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm" id="trend-chart-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-800" id="trend-chart-title">最近7次训练趋势</h3>
        <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full" id="trend-chart-badge">持续提升中</span>
      </div>

      {displayLogs.length === 0 ? (
        <div className="h-32 flex flex-col items-center justify-center text-gray-400 text-xs">
          <p>暂无训练趋势数据</p>
          <p className="mt-1 text-[10px]">开始你的第一次训练吧！</p>
        </div>
      ) : (
        <div className="relative w-full overflow-x-auto select-none">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
            <defs>
              {/* Gradient for area under line */}
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF3B30" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#FF3B30" stopOpacity="0.0" />
              </linearGradient>
              {/* Shadow effect */}
              <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#FF3B30" floodOpacity="0.2" />
              </filter>
            </defs>

            {/* Grid lines */}
            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#F2F2F7" strokeWidth="1" strokeDasharray="3" />
            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#E5E5EA" strokeWidth="1" />

            {/* Area path */}
            {areaPath && <path d={areaPath} fill="url(#chartGradient)" />}

            {/* Line path */}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#FF3B30"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#shadow)"
              />
            )}

            {/* High-contrast dots and labels */}
            {points.map((pt, i) => (
              <g key={i}>
                {/* Outer halo on hover/focus */}
                <circle cx={pt.x} cy={pt.y} r="7" fill="#FFFFFF" stroke="#FF4D42" strokeWidth="2" className="transition-all duration-200" />
                <circle cx={pt.x} cy={pt.y} r="3" fill="#FF3B30" />
                
                {/* Duration labels on top of dots */}
                <text
                  x={pt.x}
                  y={pt.y - 12}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-bold fill-red-600"
                >
                  {pt.duration}s
                </text>

                {/* X-axis date labels */}
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="text-[10px] fill-gray-400 font-medium"
                >
                  {formatDateLabel(pt.date)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-gray-400 px-1 border-t border-gray-50 pt-3">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
          <span>今日目标：保持并突破历史突破</span>
        </div>
        <span className="italic">首付：{logs[0]?.duration || 0}秒   当前最强：{Math.max(...logs.map(l => l.duration), 0)}秒</span>
      </div>
    </div>
  );
}
