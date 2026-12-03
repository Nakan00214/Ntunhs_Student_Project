import React from 'react';
import { MetabolicSyndromeResult, HealthInputs } from '../types/health';
import { AlertTriangle, CheckCircle2, AlertOctagon, HeartHandshake, TrendingUp, Info } from 'lucide-react';

interface RiskOverviewCardProps {
  result: MetabolicSyndromeResult;
  inputs: HealthInputs;
}

export const RiskOverviewCard: React.FC<RiskOverviewCardProps> = ({
  result,
  inputs,
}) => {
  const isMale = inputs.gender === 'male';

  const statusConfig = {
    normal: {
      bg: 'bg-emerald-50 border-emerald-200',
      badgeBg: 'bg-emerald-600 text-white',
      textColor: 'text-emerald-950',
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />,
      tag: '綠燈：健康常態維持',
    },
    warning: {
      bg: 'bg-amber-50 border-amber-200',
      badgeBg: 'bg-amber-600 text-white',
      textColor: 'text-amber-950',
      icon: <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />,
      tag: '黃燈：前期預警・逆轉黃金期',
    },
    danger: {
      bg: 'bg-rose-50 border-rose-200',
      badgeBg: 'bg-rose-600 text-white',
      textColor: 'text-rose-950',
      icon: <AlertOctagon className="w-6 h-6 text-rose-600 shrink-0" />,
      tag: '紅燈：高風險警戒（符合代謝症候群）',
    },
  }[result.overallStatus];

  const criteriaList = [
    {
      id: 'waist',
      title: '腹部肥胖（腰圍）',
      met: result.criteriaResults.waist,
      standard: isMale ? '標準 < 90 cm' : '標準 < 80 cm',
      current: `${inputs.waist} cm`,
    },
    {
      id: 'bp',
      title: '血壓偏高',
      met: result.criteriaResults.bp,
      standard: '標準 < 130/85 mmHg',
      current: `${inputs.systolicBP}/${inputs.diastolicBP} mmHg`,
    },
    {
      id: 'glucose',
      title: '空腹血糖偏高',
      met: result.criteriaResults.glucose,
      standard: '標準 < 100 mg/dL',
      current: `${inputs.fastingGlucose} mg/dL`,
    },
    {
      id: 'tg',
      title: '三酸甘油酯偏高',
      met: result.criteriaResults.tg,
      standard: '標準 < 150 mg/dL',
      current: `${inputs.triglycerides} mg/dL`,
    },
    {
      id: 'hdl',
      title: '好膽固醇不足',
      met: result.criteriaResults.hdl,
      standard: isMale ? '標準 ≥ 40 mg/dL' : '標準 ≥ 50 mg/dL',
      current: `${inputs.hdlCholesterol} mg/dL`,
    },
  ];

  return (
    <div className={`rounded-xl border p-5 sm:p-6 shadow-xs ${statusConfig.bg}`}>
      {/* Top Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-200/60">
        <div className="flex items-start gap-3">
          {statusConfig.icon}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusConfig.badgeBg}`}>
                {statusConfig.tag}
              </span>
              <span className="text-xs font-mono font-bold text-slate-600">
                符合指標：{result.criteriaMetCount} / {result.totalCriteria} 項
              </span>
            </div>
            <h2 className={`text-lg sm:text-xl font-bold ${statusConfig.textColor}`}>
              {result.overallStatusTitle}
            </h2>
          </div>
        </div>

        {/* Diagnosis Pill Status */}
        <div className="bg-white/90 backdrop-blur-xs px-3.5 py-2 rounded-lg border border-slate-200 text-right self-start sm:self-auto shadow-xs">
          <div className="text-[11px] text-slate-500">國健署臨床判定結果</div>
          <div className={`text-sm font-bold font-mono ${result.isDiagnosed ? 'text-rose-600' : 'text-slate-800'}`}>
            {result.isDiagnosed ? '判定為「代謝症候群」' : result.criteriaMetCount > 0 ? '代謝症候群「前期/邊緣」' : '代謝指標「全數達標」'}
          </div>
        </div>
      </div>

      {/* Summary Narrative */}
      <p className="text-sm text-slate-700 leading-relaxed mb-5">
        {result.overallSummary}
      </p>

      {/* Criteria Breakdown Grid */}
      <div className="mb-6">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
          五大核心指標達成檢核（符合 3 項即確診）
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {criteriaList.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-lg border text-left transition-all ${
                item.met
                  ? 'bg-rose-50/80 border-rose-300 text-rose-950'
                  : 'bg-white/80 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold">{item.title}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                  item.met ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {item.met ? '超標' : '正常'}
                </span>
              </div>
              <div className="font-mono text-xs font-bold mb-0.5">
                目前: {item.current}
              </div>
              <div className="text-[10px] text-slate-500">
                {item.standard}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Taiwan MOHW Epidemiological Relative Risk Grid */}
      <div className="bg-white/90 rounded-lg border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-teal-700" />
            <span className="text-xs font-bold text-slate-900">
              衛生福利部國民健康署：罹患代謝症候群之未來慢性病發生風險倍數
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            （相對於正常健康族群）
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-xs text-slate-600">糖尿病風險</div>
            <div className={`text-xl font-mono font-extrabold my-0.5 ${
              result.isDiagnosed ? 'text-rose-600' : 'text-slate-800'
            }`}>
              {result.relativeRisks.diabetes} 倍
            </div>
            <div className="text-[10px] text-slate-400">胰島素阻抗累積</div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-xs text-slate-600">高血壓風險</div>
            <div className={`text-xl font-mono font-extrabold my-0.5 ${
              result.isDiagnosed ? 'text-rose-600' : 'text-slate-800'
            }`}>
              {result.relativeRisks.hypertension} 倍
            </div>
            <div className="text-[10px] text-slate-400">交感神經刺激與血管硬化</div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-xs text-slate-600">高血脂風險</div>
            <div className={`text-xl font-mono font-extrabold my-0.5 ${
              result.isDiagnosed ? 'text-rose-600' : 'text-slate-800'
            }`}>
              {result.relativeRisks.hyperlipidemia} 倍
            </div>
            <div className="text-[10px] text-slate-400">三酸甘油酯過量合成</div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="text-xs text-slate-600">心臟病與腦中風</div>
            <div className={`text-xl font-mono font-extrabold my-0.5 ${
              result.isDiagnosed ? 'text-rose-600' : 'text-slate-800'
            }`}>
              {result.relativeRisks.cardiovascular} 倍
            </div>
            <div className="text-[10px] text-slate-400">動脈粥狀硬化斑塊沉積</div>
          </div>
        </div>

        <div className="flex items-start gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span>
            根據國健署 2022-2025 代謝症候群防治計畫統計，只要在「前期階段」積極落實體重減少 5%、規律運動與減鹽，超過半數個案能在一至兩年內完全脫離紅字。
          </span>
        </div>
      </div>
    </div>
  );
};
