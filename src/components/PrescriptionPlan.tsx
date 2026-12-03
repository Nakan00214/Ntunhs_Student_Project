import React from 'react';
import { LifestylePrescription, HealthInputs } from '../types/health';
import { Utensils, Footprints, Stethoscope, Clock, Check, Calendar, HelpCircle, FileText } from 'lucide-react';

interface PrescriptionPlanProps {
  prescription: LifestylePrescription;
  inputs: HealthInputs;
  onPrintReport: () => void;
}

export const PrescriptionPlan: React.FC<PrescriptionPlanProps> = ({
  prescription,
  inputs,
  onPrintReport,
}) => {
  return (
    <div id="prescription-section" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>個人化「生活型態改善處方箋」</span>
            <span className="text-xs font-mono font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Personalized Lifestyle Rx
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            非單向「少油少鹽」罐頭警語，依據您的異常指標組合派發可執行的三餐置換、運動與就醫準備
          </p>
        </div>

        <button
          type="button"
          onClick={onPrintReport}
          className="self-start sm:self-auto text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-300 px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
        >
          <FileText className="w-3.5 h-3.5 text-teal-700" />
          <span>列印本份處方箋</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Dietary Rx (DASH & Low Glycemic / Lipid) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-teal-50 text-teal-700 border border-teal-100">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {prescription.dietPlan.title}
                </h3>
                <span className="text-xs text-slate-500">
                  依衛福部國民健康署飲食指南與得舒飲食 (DASH) 原則
                </span>
              </div>
            </div>

            {/* Principles list */}
            <div className="space-y-2 mb-4">
              {prescription.dietPlan.principles.map((pr, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <Check className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{pr}</span>
                </div>
              ))}
            </div>

            {/* Meal Swaps Table */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-800 mb-2.5">
                一日三餐具體「減壓降脂飲食替換方案」：
              </div>
              <div className="space-y-3">
                {prescription.dietPlan.mealSwaps.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-slate-200/80 bg-white">
                    <div className="text-xs font-bold text-teal-800 mb-1.5">
                      {item.meal}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-1.5">
                      <div className="bg-rose-50/70 p-2 rounded border border-rose-100 text-rose-900">
                        <span className="font-bold block text-[10px] text-rose-600 uppercase">少吃 / 避開：</span>
                        {item.avoid}
                      </div>
                      <div className="bg-emerald-50/70 p-2 rounded border border-emerald-100 text-emerald-950">
                        <span className="font-bold block text-[10px] text-emerald-700 uppercase">替換為：</span>
                        {item.replaceWith}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      💡 轉譯機轉：{item.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 722 Blood Pressure Guide */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {prescription.monitoringPlan.rule722.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    2022 台灣高血壓治療指引官方推薦量測法
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                居家血壓 722
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              {prescription.monitoringPlan.rule722.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {prescription.monitoringPlan.rule722.steps.map((st, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <div className="text-2xl font-black font-mono text-rose-600 mb-1">
                    「{st.step}」
                  </div>
                  <div className="text-xs font-bold text-slate-800 mb-1">
                    {i === 0 ? '連續 7 天量測' : i === 1 ? '每天早晚 2 回' : '每回量測 2 遍'}
                  </div>
                  <div className="text-[11px] text-slate-500 leading-tight">
                    {st.detail}
                  </div>
                </div>
              ))}
            </div>

            {prescription.monitoringPlan.glucoseTracking && (
              <div className="mt-3 p-2.5 rounded bg-purple-50 border border-purple-200 text-xs text-purple-900">
                📌 <span className="font-bold">血糖監測提醒：</span>
                {prescription.monitoringPlan.glucoseTracking}
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Exercise & Doctor Consultation Guide */}
        <div className="space-y-4">
          {/* Exercise Rx */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
                <Footprints className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  每週有氧與阻力運動處方
                </h3>
                <span className="text-xs text-slate-500">
                  WHO 與國健署 150 分鐘中度有氧運動標準
                </span>
              </div>
            </div>

            {/* Current vs Target Progress */}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 mb-3">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-slate-600">目前每週達成度：</span>
                <span className="font-mono font-bold text-slate-900">
                  {inputs.exerciseMinutesWeekly} / 150 分鐘
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    inputs.exerciseMinutesWeekly >= 150 ? 'bg-emerald-600' : 'bg-teal-600'
                  }`}
                  style={{
                    width: `${Math.min(100, (inputs.exerciseMinutesWeekly / 150) * 100)}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                {prescription.exercisePlan.weeklyGoalText}
              </p>
            </div>

            <div className="text-xs font-bold text-slate-800 mb-2">
              適合代謝改善之運動推薦：
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600 mb-3">
              {prescription.exercisePlan.recommendedActivities.map((act, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-teal-600 font-bold">▪</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-1 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
              {prescription.exercisePlan.tips.map((tip, i) => (
                <div key={i}>💡 {tip}</div>
              ))}
            </div>
          </div>

          {/* Doctor Consultation Guide */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  就醫掛號與問診準備指南
                </h3>
                <span className="text-xs text-slate-500">
                  家醫科 / 新陳代謝科門診就診清單
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 mb-3">
              <div className="text-xs text-slate-600 mb-0.5">建議就診科別：</div>
              <div className="text-xs font-bold text-slate-900">
                {prescription.consultationGuide.recommendedDepartments.join('、')}
              </div>
              <div className="text-[11px] text-teal-800 font-semibold mt-1">
                時程急迫度：{prescription.consultationGuide.urgencyText}
              </div>
            </div>

            <div className="mb-3">
              <div className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>門診問診必問 3 大關鍵問題：</span>
              </div>
              <div className="space-y-1.5">
                {prescription.consultationGuide.questionsForDoctor.map((q, i) => (
                  <div key={i} className="text-xs text-slate-700 bg-indigo-50/50 p-2 rounded border border-indigo-100">
                    <span className="font-mono font-bold text-indigo-800 mr-1">{i + 1}.</span>
                    {q}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-800 mb-1">
                看診請務必攜帶：
              </div>
              <ul className="text-xs text-slate-600 space-y-1">
                {prescription.consultationGuide.itemsToBring.map((item, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span className="text-teal-600">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
