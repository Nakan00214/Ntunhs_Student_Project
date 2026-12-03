import React from 'react';
import { RadarDataPoint } from '../types/health';

interface MetabolicRadarChartProps {
  radarData: RadarDataPoint[];
  isDiagnosed: boolean;
}

export const MetabolicRadarChart: React.FC<MetabolicRadarChartProps> = ({
  radarData,
  isDiagnosed,
}) => {
  const size = 380;
  const center = size / 2;
  const radius = 135;
  const totalAxes = radarData.length;

  // Calculate coordinates for a given axis index and normalized value (0-100)
  const getCoordinates = (index: number, val: number) => {
    // Start from top (-90 degrees)
    const angle = (Math.PI * 2 * index) / totalAxes - Math.PI / 2;
    const r = (val / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Safe boundary polygon at 50 (MOHW risk threshold)
  const thresholdPoints = radarData
    .map((_, i) => {
      const { x, y } = getCoordinates(i, 50);
      return `${x},${y}`;
    })
    .join(' ');

  // Safe green target zone polygon at 35
  const idealPoints = radarData
    .map((_, i) => {
      const { x, y } = getCoordinates(i, 35);
      return `${x},${y}`;
    })
    .join(' ');

  // User's actual value polygon
  const userPoints = radarData
    .map((pt, i) => {
      const { x, y } = getCoordinates(i, Math.min(100, Math.max(10, pt.value)));
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div id="radar-section" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col items-center">
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>五維度代謝症候群風險雷達圖</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              MOHW 5-Axis Radar
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            紅色虛線為「國健署危險門檻（50%）」，頂點向外擴張超出紅線即代表該項已步入異常
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] text-slate-600 self-start sm:self-auto">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60 inline-block border border-emerald-600" />
            <span>理想安全區</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-rose-500 inline-block" />
            <span>國健署標準門檻</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block" />
            <span>您的健檢數值</span>
          </div>
        </div>
      </div>

      <div className="relative w-full max-w-[380px] aspect-square flex items-center justify-center my-2">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full overflow-visible select-none"
        >
          {/* Background Concentric Grid Polygons */}
          {[25, 50, 75, 100].map((level) => {
            const pts = radarData
              .map((_, i) => {
                const { x, y } = getCoordinates(i, level);
                return `${x},${y}`;
              })
              .join(' ');
            return (
              <polygon
                key={level}
                points={pts}
                fill="none"
                stroke={level === 50 ? '#f43f5e' : '#e2e8f0'}
                strokeWidth={level === 50 ? '1.5' : '1'}
                strokeDasharray={level === 50 ? '4 3' : undefined}
                opacity={level === 50 ? 0.85 : 0.6}
              />
            );
          })}

          {/* Radial Axis Spokes */}
          {radarData.map((_, i) => {
            const { x, y } = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="#cbd5e1"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            );
          })}

          {/* Ideal Safe Zone Fill */}
          <polygon
            points={idealPoints}
            fill="#10b981"
            fillOpacity="0.08"
            stroke="#10b981"
            strokeWidth="1"
          />

          {/* User Data Polygon */}
          <polygon
            points={userPoints}
            fill={isDiagnosed ? '#f43f5e' : '#0d9488'}
            fillOpacity="0.28"
            stroke={isDiagnosed ? '#e11d48' : '#0f766e'}
            strokeWidth="2.5"
            className="transition-all duration-300"
          />

          {/* Vertex Nodes & Numerical Badges */}
          {radarData.map((pt, i) => {
            const { x, y } = getCoordinates(i, Math.min(100, Math.max(10, pt.value)));
            const isDanger = pt.status === 'danger';

            // Outer label coordinates
            const labelCoord = getCoordinates(i, 126);

            return (
              <g key={i}>
                {/* Node dot on polygon */}
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill={isDanger ? '#e11d48' : '#0f766e'}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all duration-300"
                />

                {/* Vertex Label */}
                <text
                  x={labelCoord.x}
                  y={labelCoord.y - 8}
                  textAnchor="middle"
                  className="text-[12px] font-bold fill-slate-800"
                >
                  {pt.shortAxis}
                </text>
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + 7}
                  textAnchor="middle"
                  className={`text-[11px] font-mono font-bold ${
                    isDanger ? 'fill-rose-600' : 'fill-slate-600'
                  }`}
                >
                  {pt.actualValue} {pt.unit}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Metric Quick Interpretation Ribbon */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 border-t border-slate-100 text-center">
        {radarData.map((pt) => {
          const isDanger = pt.status === 'danger';
          return (
            <div
              key={pt.shortAxis}
              className={`p-2 rounded-lg text-xs ${
                isDanger ? 'bg-rose-50 text-rose-800 font-semibold' : 'bg-slate-50 text-slate-700'
              }`}
            >
              <div className="text-[11px] text-slate-500">{pt.shortAxis}</div>
              <div className="font-mono font-bold mt-0.5">
                {pt.actualValue} <span className="text-[10px] font-normal">{pt.unit}</span>
              </div>
              <div className="text-[10px] mt-0.5">
                {isDanger ? '⚠️ 達危險門檻' : '✓ 正常範圍'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
