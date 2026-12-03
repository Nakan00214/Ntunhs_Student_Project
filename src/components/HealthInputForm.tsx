import React, { useState } from 'react';
import { HealthInputs, Gender } from '../types/health';
import { calculateBMI } from '../utils/healthCalculator';
import { Sliders, HelpCircle, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';

interface HealthInputFormProps {
  inputs: HealthInputs;
  onChange: (inputs: HealthInputs) => void;
  onReset: () => void;
}

export const HealthInputForm: React.FC<HealthInputFormProps> = ({
  inputs,
  onChange,
  onReset,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);

  const updateField = <K extends keyof HealthInputs>(key: K, value: HealthInputs[K]) => {
    onChange({
      ...inputs,
      [key]: value,
    });
  };

  const isMale = inputs.gender === 'male';

  return (
    <div id="input-section" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-7 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-teal-700" />
            <h2 className="text-lg font-bold text-slate-900">
              輸入健檢關鍵生化與生理指標
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            國健署成人預防保健核心五大項（腰圍、血壓、血糖、三酸甘油酯、好膽固醇），即時交叉計算
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="self-start sm:self-auto text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>重設為標準值</span>
        </button>
      </div>

      <div className="space-y-6">
        {/* Section 1: Basic Anthropometric Profile */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-3">
            一、基本體位與生理特徵
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Gender Toggle */}
            <div className="bg-slate-50/80 p-3.5 rounded-lg border border-slate-200/80">
              <label className="text-xs font-medium text-slate-700 block mb-2">
                生理性別（影響腰圍與好膽固醇判讀）
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateField('gender', 'male')}
                  className={`py-2 text-xs font-semibold rounded-md transition-all ${
                    isMale
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  男性 (腰圍&lt;90)
                </button>
                <button
                  type="button"
                  onClick={() => updateField('gender', 'female')}
                  className={`py-2 text-xs font-semibold rounded-md transition-all ${
                    !isMale
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  女性 (腰圍&lt;80)
                </button>
              </div>
            </div>

            {/* Age */}
            <div className="bg-slate-50/80 p-3.5 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-slate-700">年齡 (歲)</label>
                <span className="font-mono text-xs font-bold text-slate-900">{inputs.age} 歲</span>
              </div>
              <input
                type="range"
                min="18"
                max="90"
                value={inputs.age}
                onChange={(e) => updateField('age', Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="text-[11px] text-slate-400 mt-1">
                40歲以上符合國健署免費預防保健資格
              </div>
            </div>

            {/* Height & Weight with Auto BMI */}
            <div className="bg-slate-50/80 p-3.5 rounded-lg border border-slate-200/80">
              <div className="grid grid-cols-2 gap-2 mb-1">
                <div>
                  <label className="text-xs font-medium text-slate-700 block">身高 (cm)</label>
                  <input
                    type="number"
                    min="120"
                    max="220"
                    value={inputs.height}
                    onChange={(e) => updateField('height', Number(e.target.value))}
                    className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700 block">體重 (kg)</label>
                  <input
                    type="number"
                    min="30"
                    max="180"
                    step="0.5"
                    value={inputs.weight}
                    onChange={(e) => updateField('weight', Number(e.target.value))}
                    className="w-full mt-1 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                </div>
              </div>
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between items-center">
                <span>BMI 換算：</span>
                <span className="font-mono font-bold text-slate-900">
                  {bmiInfo.bmi} ({bmiInfo.label})
                </span>
              </div>
            </div>

            {/* Waist Circumference (Core Criteria #1) */}
            <div className="bg-slate-50/80 p-3.5 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                  <span>腰圍 (cm)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-100/60 px-1 py-0.2 rounded font-semibold">
                    核心指標
                  </span>
                </label>
                <span className="font-mono text-xs font-bold text-slate-900">{inputs.waist} cm</span>
              </div>
              <input
                type="range"
                min="50"
                max="130"
                value={inputs.waist}
                onChange={(e) => updateField('waist', Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                <span>國健署標準門檻：</span>
                <span className={inputs.waist >= (isMale ? 90 : 80) ? 'text-rose-600 font-bold' : 'text-emerald-700 font-semibold'}>
                  {isMale ? '≥ 90 cm 超標' : '≥ 80 cm 超標'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Blood Pressure & Glycemic Control */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-3">
            二、血壓與空腹血糖指標
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Blood Pressure (Core Criteria #2) */}
            <div className="bg-slate-50/80 p-4 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <span className="font-bold">收縮壓 / 舒張壓 (mmHg)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-100/60 px-1 py-0.2 rounded font-semibold">
                    核心指標
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {inputs.systolicBP} / {inputs.diastolicBP} mmHg
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">收縮壓 (標準 &lt; 130)</label>
                  <input
                    type="number"
                    min="70"
                    max="220"
                    value={inputs.systolicBP}
                    onChange={(e) => updateField('systolicBP', Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 block mb-1">舒張壓 (標準 &lt; 85)</label>
                  <input
                    type="number"
                    min="40"
                    max="140"
                    value={inputs.diastolicBP}
                    onChange={(e) => updateField('diastolicBP', Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputs.takesBPMeds}
                    onChange={(e) => updateField('takesBPMeds', e.target.checked)}
                    className="rounded accent-teal-600 text-teal-600 focus:ring-teal-500 h-3.5 w-3.5"
                  />
                  <span className="text-xs text-slate-600">目前有規律服用降血壓藥物</span>
                </label>
                <span className="text-[11px] text-slate-400">（服藥者直接計入代謝風險）</span>
              </div>
            </div>

            {/* Fasting Glucose (Core Criteria #3) */}
            <div className="bg-slate-50/80 p-4 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <span className="font-bold">空腹血糖 AC Sugar (mg/dL)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-100/60 px-1 py-0.2 rounded font-semibold">
                    核心指標
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {inputs.fastingGlucose} mg/dL
                </span>
              </div>

              <div className="mb-3">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="60"
                    max="250"
                    value={inputs.fastingGlucose}
                    onChange={(e) => updateField('fastingGlucose', Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <input
                    type="number"
                    min="60"
                    max="350"
                    value={inputs.fastingGlucose}
                    onChange={(e) => updateField('fastingGlucose', Number(e.target.value))}
                    className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 text-center"
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>正常 &lt; 100</span>
                  <span className="text-amber-700">100~125 糖尿病前期</span>
                  <span className="text-rose-700">≥ 126 糖尿病警戒</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputs.takesGlucoseMeds}
                    onChange={(e) => updateField('takesGlucoseMeds', e.target.checked)}
                    className="rounded accent-teal-600 text-teal-600 focus:ring-teal-500 h-3.5 w-3.5"
                  />
                  <span className="text-xs text-slate-600">目前有規律服用降血糖藥或打胰島素</span>
                </label>
                <span className="text-[11px] text-slate-400">（服藥者直接計入代謝風險）</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Blood Lipid Profile */}
        <div>
          <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-3">
            三、血脂肪核心生化指標
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Triglycerides (Core Criteria #4) */}
            <div className="bg-slate-50/80 p-4 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <span className="font-bold">三酸甘油酯 TG (mg/dL)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-100/60 px-1 py-0.2 rounded font-semibold">
                    核心指標
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {inputs.triglycerides} mg/dL
                </span>
              </div>

              <div className="mb-3">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="30"
                    max="450"
                    value={inputs.triglycerides}
                    onChange={(e) => updateField('triglycerides', Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <input
                    type="number"
                    min="30"
                    max="600"
                    value={inputs.triglycerides}
                    onChange={(e) => updateField('triglycerides', Number(e.target.value))}
                    className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 text-center"
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>正常 &lt; 150</span>
                  <span className="text-amber-700">150~199 邊緣偏高</span>
                  <span className="text-rose-700">≥ 200 高血脂</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputs.takesLipidMeds}
                    onChange={(e) => updateField('takesLipidMeds', e.target.checked)}
                    className="rounded accent-teal-600 text-teal-600 focus:ring-teal-500 h-3.5 w-3.5"
                  />
                  <span className="text-xs text-slate-600">目前有規律服用降血脂藥物</span>
                </label>
                <span className="text-[11px] text-slate-400">（服藥者直接計入代謝風險）</span>
              </div>
            </div>

            {/* HDL-C (Core Criteria #5) */}
            <div className="bg-slate-50/80 p-4 rounded-lg border border-slate-200/80">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                  <span className="font-bold">高密度膽固醇 HDL-C (好膽固醇)</span>
                  <span className="text-[10px] text-teal-700 bg-teal-100/60 px-1 py-0.2 rounded font-semibold">
                    核心指標
                  </span>
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {inputs.hdlCholesterol} mg/dL
                </span>
              </div>

              <div className="mb-3">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="20"
                    max="90"
                    value={inputs.hdlCholesterol}
                    onChange={(e) => updateField('hdlCholesterol', Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <input
                    type="number"
                    min="20"
                    max="110"
                    value={inputs.hdlCholesterol}
                    onChange={(e) => updateField('hdlCholesterol', Number(e.target.value))}
                    className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-mono font-bold text-slate-900 text-center"
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span className={inputs.hdlCholesterol < (isMale ? 40 : 50) ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                    國健署標準：{isMale ? '男 ≥ 40' : '女 ≥ 50'} mg/dL（越高越好）
                  </span>
                  <span className="text-emerald-700">血管清道夫保護指標</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                HDL-C 偏低代表血管內壁堆積物回收力不足，動脈粥狀硬化風險上升。
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Expandable Advanced Medical Markers & Lifestyle */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-800">
                展開進階生化指標與生活習慣（選填：總膽固醇、壞膽固醇 LDL-C、糖化血色素 HbA1c、運動量）
              </span>
              <span className="text-[11px] text-slate-500">
                {showAdvanced ? '（點擊收合）' : '（點擊填寫更多體檢項目）'}
              </span>
            </div>
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showAdvanced && (
            <div className="p-4 bg-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-slate-200">
              {/* Total Cholesterol */}
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  總膽固醇 Total Cholesterol (mg/dL)
                </label>
                <input
                  type="number"
                  placeholder="如: 195"
                  value={inputs.totalCholesterol || ''}
                  onChange={(e) => updateField('totalCholesterol', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono text-slate-900"
                />
                <span className="text-[10px] text-slate-400 block mt-1">參考正常值：&lt; 200 mg/dL</span>
              </div>

              {/* LDL-C */}
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  低密度膽固醇 LDL-C (壞膽固醇 mg/dL)
                </label>
                <input
                  type="number"
                  placeholder="如: 120"
                  value={inputs.ldlCholesterol || ''}
                  onChange={(e) => updateField('ldlCholesterol', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono text-slate-900"
                />
                <span className="text-[10px] text-slate-400 block mt-1">動脈硬化核心指標：&lt; 100 mg/dL 理想</span>
              </div>

              {/* HbA1c */}
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  糖化血色素 HbA1c (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="如: 5.4"
                  value={inputs.hba1c || ''}
                  onChange={(e) => updateField('hba1c', e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs font-mono text-slate-900"
                />
                <span className="text-[10px] text-slate-400 block mt-1">近三個月平均血糖：4.0-5.6% 正常</span>
              </div>

              {/* Weekly Exercise Minutes */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-medium text-slate-700">每週中等強度運動 (分鐘)</label>
                  <span className="text-xs font-mono font-bold text-slate-900">
                    {inputs.exerciseMinutesWeekly} 分鐘
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  step="10"
                  value={inputs.exerciseMinutesWeekly}
                  onChange={(e) => updateField('exerciseMinutesWeekly', Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 block mt-1">國健署目標：每週 ≥ 150 分鐘中度有氧</span>
              </div>

              {/* Smoker Status */}
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">吸菸習慣</label>
                <select
                  value={inputs.smokerStatus}
                  onChange={(e) => updateField('smokerStatus', e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-xs text-slate-900"
                >
                  <option value="never">從不吸菸</option>
                  <option value="former">已成功戒菸</option>
                  <option value="current">目前仍有吸菸</option>
                </select>
                <span className="text-[10px] text-slate-400 block mt-1">菸品尼古丁會直接損害血管內皮細胞</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
