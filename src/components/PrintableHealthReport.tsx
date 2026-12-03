import React from 'react';
import { HealthInputs, MetabolicSyndromeResult, MetricEvaluation, LifestylePrescription } from '../types/health';
import { calculateBMI } from '../utils/healthCalculator';

interface PrintableHealthReportProps {
  inputs: HealthInputs;
  result: MetabolicSyndromeResult;
  metrics: MetricEvaluation[];
  prescription: LifestylePrescription;
}

export const PrintableHealthReport: React.FC<PrintableHealthReportProps> = ({
  inputs,
  result,
  metrics,
  prescription,
}) => {
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);
  const todayStr = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="hidden print:block p-8 bg-white text-black max-w-4xl mx-auto space-y-6">
      {/* Print Header */}
      <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            HealthVibe 個人健康改善處方箋 · 健檢報告白話解析卡
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            臨床指引基準：衛生福利部國民健康署（HPA）2022-2026 成人預防保健與代謝症候群防治計畫
          </p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <div>列印日期：{todayStr}</div>
          <div className="font-mono">隱私模式：純前端本機即時運算</div>
        </div>
      </div>

      {/* Patient Profile & Metabolic Syndrome Status */}
      <div className="grid grid-cols-2 gap-4 border border-slate-300 p-4 rounded-lg bg-slate-50">
        <div>
          <div className="text-xs font-bold text-slate-500 uppercase">受評者基本生理特徵</div>
          <div className="text-sm font-semibold mt-1">
            生理性別：{inputs.gender === 'male' ? '男性' : '女性'} · 年齡：{inputs.age} 歲
          </div>
          <div className="text-xs text-slate-700 mt-0.5">
            身高：{inputs.height} cm · 體重：{inputs.weight} kg · BMI：{bmiInfo.bmi} ({bmiInfo.label})
          </div>
        </div>

        <div className="border-l border-slate-200 pl-4">
          <div className="text-xs font-bold text-slate-500 uppercase">國健署代謝症候群綜合判定</div>
          <div className="text-sm font-bold text-slate-900 mt-1">
            {result.overallStatusTitle}
          </div>
          <div className="text-xs text-slate-700 mt-0.5">
            符合危險指標：{result.criteriaMetCount} / 5 項（滿 3 項確診）
          </div>
        </div>
      </div>

      {/* Five Core Criteria Status Table */}
      <div>
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
          一、國健署代謝症候群五大核心生化指標檢核
        </h2>
        <table className="w-full text-left text-xs border border-slate-300 border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="p-2 font-bold">指標名稱</th>
              <th className="p-2 font-bold">受測數值</th>
              <th className="p-2 font-bold">國健署標準</th>
              <th className="p-2 font-bold">狀態判定</th>
              <th className="p-2 font-bold">白話機轉比喻</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {metrics.map((m) => (
              <tr key={m.id}>
                <td className="p-2 font-semibold">{m.name}</td>
                <td className="p-2 font-mono font-bold">
                  {m.value} {m.unit}
                </td>
                <td className="p-2 text-slate-600">{m.standardRangeText}</td>
                <td className="p-2 font-semibold">
                  {m.status === 'danger' ? '⚠️ 超標' : m.status === 'warning' ? '⚡ 邊緣' : '✓ 正常'}
                </td>
                <td className="p-2 text-slate-600">{m.metaphorTitle}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Lifestyle Rx: Diet Swaps */}
      <div className="print-break-inside-avoid">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
          二、個人化「一日三餐生活改善飲食處方箋」（得舒飲食 DASH 與減醣原則）
        </h2>
        <div className="border border-slate-300 rounded-lg p-3 space-y-2">
          {prescription.dietPlan.mealSwaps.map((item, idx) => (
            <div key={idx} className="text-xs border-b border-slate-100 pb-2 last:border-none last:pb-0">
              <span className="font-bold text-slate-900">{item.meal}：</span>
              <span className="text-red-700 line-through mr-2">【避開】{item.avoid}</span>
              <span className="text-emerald-800 font-semibold">【替換】{item.replaceWith}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 722 Blood Pressure Log Table */}
      <div className="print-break-inside-avoid">
        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
          三、居家血壓量測「722 原則」連續 7 天自主記錄表（請每日填寫後攜帶至門診）
        </h2>
        <table className="w-full text-center text-xs border border-slate-300 border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300">
              <th className="p-1.5 font-bold border-r border-slate-300">量測天數</th>
              <th className="p-1.5 font-bold border-r border-slate-300">早晨量測 1 (收縮/舒張)</th>
              <th className="p-1.5 font-bold border-r border-slate-300">早晨量測 2 (收縮/舒張)</th>
              <th className="p-1.5 font-bold border-r border-slate-300">早晨平均值</th>
              <th className="p-1.5 font-bold border-r border-slate-300">晚間量測 1 (收縮/舒張)</th>
              <th className="p-1.5 font-bold border-r border-slate-300">晚間量測 2 (收縮/舒張)</th>
              <th className="p-1.5 font-bold">晚間平均值</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 font-mono">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <tr key={day}>
                <td className="p-2 border-r border-slate-200 font-sans font-bold">第 {day} 天</td>
                <td className="p-2 border-r border-slate-200 text-slate-400">___ / ___</td>
                <td className="p-2 border-r border-slate-200 text-slate-400">___ / ___</td>
                <td className="p-2 border-r border-slate-200 text-slate-400">___ / ___</td>
                <td className="p-2 border-r border-slate-200 text-slate-400">___ / ___</td>
                <td className="p-2 border-r border-slate-200 text-slate-400">___ / ___</td>
                <td className="p-2 text-slate-400">___ / ___</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Doctor Consultation Checklist */}
      <div className="print-break-inside-avoid border border-slate-300 rounded-lg p-3 bg-slate-50 text-xs">
        <div className="font-bold text-slate-900 mb-1">
          建議就診科別：{prescription.consultationGuide.recommendedDepartments.join('、')}
        </div>
        <div className="text-slate-700">
          <strong>就醫必問 3 大關鍵問題：</strong>
          <ol className="list-decimal list-inside mt-1 space-y-0.5">
            {prescription.consultationGuide.questionsForDoctor.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Official Disclaimer */}
      <div className="pt-2 border-t border-slate-300 text-[10px] text-slate-500 leading-tight">
        聲明：本系統由健康管理系師生依據衛生福利部國民健康署最新成人預防保健與代謝症候群防治計畫指引研發，旨在促進民眾健康識能（Health Literacy）與生活型態自我照護。本報告內容非供臨床醫療診斷或處方之單一依據，若有身體不適或重大異常，請盡速洽詢合格醫師診治。
      </div>
    </div>
  );
};
