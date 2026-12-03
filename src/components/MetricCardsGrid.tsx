import React from 'react';
import { MetricEvaluation } from '../types/health';
import { Heart, Activity, Flame, ShieldAlert, Sparkles, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface MetricCardsGridProps {
  metrics: MetricEvaluation[];
}

export const MetricCardsGrid: React.FC<MetricCardsGridProps> = ({ metrics }) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'anthropometric':
        return <Flame className="w-4 h-4 text-amber-500" />;
      case 'blood_pressure':
        return <Activity className="w-4 h-4 text-rose-500" />;
      case 'glycemic':
        return <Sparkles className="w-4 h-4 text-purple-500" />;
      case 'lipid':
        return <Heart className="w-4 h-4 text-teal-600" />;
      default:
        return <Info className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div id="breakdown-section" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>各項生化指標「白話文機轉解讀卡」</span>
            <span className="text-xs font-mono font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              Health Literacy Translation
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            擺脫生硬英文縮寫與孤立數字，以臨床機轉轉譯生動日常比喻，看懂紅字背後的生理意義
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {metrics.map((metric) => {
          const isDanger = metric.status === 'danger';
          const isWarning = metric.status === 'warning';

          const cardBorder = isDanger
            ? 'border-rose-200 bg-rose-50/20'
            : isWarning
            ? 'border-amber-200 bg-amber-50/20'
            : 'border-slate-200 bg-white';

          const statusBadge = isDanger
            ? 'bg-rose-100 text-rose-800 border-rose-300'
            : isWarning
            ? 'bg-amber-100 text-amber-800 border-amber-300'
            : 'bg-emerald-100 text-emerald-800 border-emerald-300';

          return (
            <div
              key={metric.id}
              className={`rounded-xl border p-5 transition-all shadow-xs flex flex-col justify-between ${cardBorder}`}
            >
              <div>
                {/* Header: Title, Value, Status */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-white border border-slate-200 shadow-2xs">
                      {getCategoryIcon(metric.category)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {metric.name}
                      </h3>
                      <div className="text-[11px] text-slate-400">
                        國健署標準：{metric.standardRangeText}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-mono font-bold text-slate-900">
                      {metric.value} <span className="text-xs font-normal text-slate-500">{metric.unit}</span>
                    </div>
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mt-0.5 ${statusBadge}`}>
                      {metric.statusLabel}
                    </span>
                  </div>
                </div>

                {/* Metaphor Narrative Box */}
                <div className="bg-white/90 rounded-lg border border-slate-200/80 p-3.5 mb-3 shadow-2xs">
                  <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600 inline-block" />
                    <span>【白話比喻】{metric.metaphorTitle}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {metric.metaphorDesc}
                  </p>
                </div>

                {/* Clinical Meaning */}
                <div className="text-xs text-slate-600 mb-2">
                  <span className="font-semibold text-slate-700">臨床危害：</span>
                  {metric.clinicalMeaning}
                </div>
              </div>

              {/* Action Advice Strip */}
              <div className="pt-3 border-t border-slate-200/60 mt-2">
                <div className="text-xs text-teal-950 bg-teal-50/80 p-2.5 rounded-md border border-teal-200/60">
                  <span className="font-bold text-teal-800">【改善行動指引】</span>
                  {metric.actionGuideline}
                </div>
                <div className="text-[10px] text-slate-400 mt-2 text-right">
                  依據：{metric.officialReference}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
