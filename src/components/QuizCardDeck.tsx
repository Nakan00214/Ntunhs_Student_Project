import React, { useState } from 'react';
import { HealthInputs } from '../types/health';
import { calculateBMI } from '../utils/healthCalculator';
import { ChibiMascot } from './ChibiMascot';
import { ChevronLeft, Sparkles, ArrowRight, Minus, Plus, Pill, ChevronDown, ChevronUp } from 'lucide-react';

interface QuizCardDeckProps {
  inputs: HealthInputs;
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  onInputChange: (newInputs: HealthInputs) => void;
  onCompleteQuiz: () => void;
  onOpenPresets: () => void;
}

interface TouchSliderControlProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step?: number;
  hint?: string;
  onChange: (val: number) => void;
}

const TouchSliderControl: React.FC<TouchSliderControlProps> = ({
  id,
  label,
  value,
  unit,
  min,
  max,
  step = 1,
  hint,
  onChange,
}) => {
  const clamp = (v: number) => {
    const rounded = Number(v.toFixed(1));
    return Math.min(max, Math.max(min, rounded));
  };

  return (
    <div className="well-inset p-4 sm:p-5 rounded-2xl">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <label htmlFor={id} className="text-sm sm:text-base font-bold text-[#111827]">
          {label}
        </label>
        <span className="font-clinical text-lg sm:text-xl font-bold text-[#14532D] whitespace-nowrap">
          {value}{' '}
          <span className="text-xs sm:text-sm font-semibold text-[#4B5563]">{unit}</span>
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label={`減少 ${label}`}
          onClick={() => onChange(clamp(value - step))}
          className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] hover:bg-[#F1F5F9] active:scale-95 transition-all flex items-center justify-center"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="kawaii-slider flex-1"
        />

        <button
          type="button"
          aria-label={`增加 ${label}`}
          onClick={() => onChange(clamp(value + step))}
          className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] hover:bg-[#F1F5F9] active:scale-95 transition-all flex items-center justify-center"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {hint && (
        <span className="text-xs sm:text-sm text-[#4B5563] block mt-1.5 leading-snug">
          {hint}
        </span>
      )}
    </div>
  );
};

export const QuizCardDeck: React.FC<QuizCardDeckProps> = ({
  inputs,
  currentStep,
  totalSteps,
  onStepChange,
  onInputChange,
  onCompleteQuiz,
  onOpenPresets,
}) => {
  const [showAdvancedInStep5, setShowAdvancedInStep5] = useState(false);
  const isMale = inputs.gender === 'male';
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);

  const update = <K extends keyof HealthInputs>(key: K, val: HealthInputs[K]) => {
    onInputChange({
      ...inputs,
      [key]: val,
    });
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      onStepChange(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onCompleteQuiz();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      onStepChange(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const waistThreshold = isMale ? 90 : 80;
  const isWaistHigh = inputs.waist >= waistThreshold;
  const isBPHigh = inputs.systolicBP >= 130 || inputs.diastolicBP >= 85 || inputs.takesBPMeds;
  const isGlucoseHigh = inputs.fastingGlucose >= 100 || inputs.takesGlucoseMeds;
  const isLipidHigh =
    inputs.triglycerides >= 150 ||
    (isMale ? inputs.hdlCholesterol < 40 : inputs.hdlCholesterol < 50);

  const stepTitles = [
    '身形體位筆記',
    '腰圍量測筆記',
    '居家與診間血壓',
    '空腹血糖指標',
    '血脂與好膽固醇',
  ];

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-3 sm:py-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs sm:text-sm font-bold text-[#14532D] tracking-wide bg-[#DCFCE7] px-3 py-1 rounded-full border border-[#86EFAC] whitespace-nowrap shrink-0 font-clinical">
            第 {currentStep} / {totalSteps} 題
          </span>
          <span className="text-sm sm:text-base font-bold text-[#374151] truncate">
            {stepTitles[currentStep - 1]}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenPresets}
          className="min-h-[40px] px-2.5 text-xs sm:text-sm font-bold text-[#92400E] hover:text-[#7D4107] underline underline-offset-4 flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>載入範例</span>
        </button>
      </div>

      {/* Progress Bar with Large Thumb Hit Area */}
      <div className="grid grid-cols-5 gap-2 mb-5">
        {[1, 2, 3, 4, 5].map((step) => (
          <button
            key={step}
            type="button"
            aria-label={`跳至第 ${step} 題：${stepTitles[step - 1]}`}
            onClick={() => onStepChange(step)}
            className="py-2 flex items-center focus-visible:outline-none"
          >
            <span
              className={`h-2 w-full rounded-full transition-all ${
                step === currentStep
                  ? 'bg-[#166534] ring-2 ring-[#86EFAC]'
                  : step < currentStep
                  ? 'bg-[#22C55E]'
                  : 'bg-[#E2D6BF]'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Main Journal Card */}
      <div className="journal-sheet rounded-3xl p-5 sm:p-8">
        {/* CARD 1: Body Profile (Shiba Scale Mascot) */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#111827] text-balance">
                第一步：柴犬測量員的體態日記
              </h2>
              <p className="text-sm text-[#374151] mt-1.5 leading-relaxed">
                生理性別會決定國健署腰圍（男 90 / 女 80）與好膽固醇標準唷！
              </p>
            </div>

            <ChibiMascot
              type="shiba_scale"
              mood={
                bmiInfo.status === 'normal'
                  ? 'happy'
                  : bmiInfo.status === 'warning'
                  ? 'warning'
                  : 'danger'
              }
              comment={`「旺旺！目前您的換算 BMI 是 ${bmiInfo.bmi}（${bmiInfo.label}）。維持規律散步與均衡飲食，就能保持元氣活力喔！」`}
            />

            {/* Gender Toggle */}
            <div className="well-inset p-1.5 rounded-2xl grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => update('gender', 'male')}
                className={`min-h-[56px] px-3 py-2.5 rounded-xl transition-all flex flex-col items-center justify-center ${
                  isMale
                    ? 'bg-[#166534] text-white shadow-[0_2px_8px_-2px_rgba(78,122,46,0.4)]'
                    : 'bg-[#FFFFFF] text-[#374151] hover:bg-white'
                }`}
              >
                <span className="text-sm sm:text-base font-bold">男性</span>
                <span
                  className={`text-xs mt-0.5 font-medium ${
                    isMale ? 'text-white/90' : 'text-[#4B5563]'
                  }`}
                >
                  標準腰圍 &lt; 90 cm
                </span>
              </button>
              <button
                type="button"
                onClick={() => update('gender', 'female')}
                className={`min-h-[56px] px-3 py-2.5 rounded-xl transition-all flex flex-col items-center justify-center ${
                  !isMale
                    ? 'bg-[#B91C1C] text-white shadow-[0_2px_8px_-2px_rgba(194,59,85,0.4)]'
                    : 'bg-[#FFFFFF] text-[#374151] hover:bg-white'
                }`}
              >
                <span className="text-sm sm:text-base font-bold">女性</span>
                <span
                  className={`text-xs mt-0.5 font-medium ${
                    !isMale ? 'text-white/90' : 'text-[#4B5563]'
                  }`}
                >
                  標準腰圍 &lt; 80 cm
                </span>
              </button>
            </div>

            {/* Sliders with +/- Steppers */}
            <div className="space-y-3.5">
              <TouchSliderControl
                id="input-height"
                label="我的身高"
                value={inputs.height}
                unit="cm"
                min={130}
                max={210}
                onChange={(v) => update('height', v)}
              />
              <TouchSliderControl
                id="input-weight"
                label="我的體重"
                value={inputs.weight}
                unit="kg"
                min={35}
                max={140}
                step={0.5}
                onChange={(v) => update('weight', v)}
              />
              <TouchSliderControl
                id="input-age"
                label="我的年齡"
                value={inputs.age}
                unit="歲"
                min={18}
                max={90}
                hint="衛福部提醒：2025 年起 30–39 歲每 5 年、40 歲以上每 3 年享有免費成人健檢"
                onChange={(v) => update('age', v)}
              />
            </div>

            {/* Japanese Hanko Stamp for BMI */}
            <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs sm:text-sm text-[#92400E] font-bold">
                  體態檢定結果
                </div>
                <div className="font-clinical text-2xl font-bold text-[#111827]">
                  BMI {bmiInfo.bmi}
                </div>
              </div>
              <div
                className={`kawaii-stamp px-4 py-1.5 text-sm whitespace-nowrap ${
                  bmiInfo.status === 'normal'
                    ? 'border-[#166534] text-[#14532D] bg-[#FFFFFF]'
                    : bmiInfo.status === 'warning'
                    ? 'border-[#B45309] text-[#92400E] bg-[#FFFFFF]'
                    : 'border-[#B91C1C] text-[#991B1B] bg-[#FFFFFF]'
                }`}
              >
                {bmiInfo.status === 'normal'
                  ? '合格維持'
                  : bmiInfo.status === 'warning'
                  ? '邊緣注意'
                  : '建議減重'}
              </div>
            </div>
          </div>
        )}

        {/* CARD 2: Waist (Onigiri Mascot) */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#111827] text-balance">
                第二步：肚肚飯糰君量量看
              </h2>
              <p className="text-sm text-[#374151] mt-1.5 leading-relaxed">
                腹部內臟脂肪是全身代謝的隱形發炎工廠唷
              </p>
            </div>

            <ChibiMascot
              type="onigiri_tummy"
              mood={isWaistHigh ? 'danger' : 'happy'}
              comment={
                isWaistHigh
                  ? `「哎呀～飯糰君變得圓滾滾啦（${inputs.waist} cm）！國健署標準是${isMale ? '男 < 90' : '女 < 80'} 公分，內臟脂肪正在悄悄囤積喔！」`
                  : `「太棒了！目前的腰圍是 ${inputs.waist} cm，飯糰身材非常標準輕盈～請繼續保持唷！」`
              }
            />

            {/* Waist Hero Scrubber */}
            <div className="well-inset p-5 sm:p-6 rounded-3xl text-center">
              <label
                htmlFor="input-waist"
                className="text-sm sm:text-base text-[#374151] font-bold block mb-1"
              >
                目前腰圍數值
              </label>
              <div className="font-clinical text-4xl sm:text-5xl font-bold text-[#111827] my-2">
                {inputs.waist}{' '}
                <span className="text-lg font-semibold text-[#4B5563]">cm</span>
              </div>

              <div className="flex items-center gap-2.5 my-3">
                <button
                  type="button"
                  aria-label="減少腰圍"
                  onClick={() => update('waist', Math.max(55, inputs.waist - 1))}
                  className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] active:scale-95 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="input-waist"
                  type="range"
                  min="55"
                  max="125"
                  value={inputs.waist}
                  onChange={(e) => update('waist', Number(e.target.value))}
                  className="kawaii-slider flex-1"
                />
                <button
                  type="button"
                  aria-label="增加腰圍"
                  onClick={() => update('waist', Math.min(125, inputs.waist + 1))}
                  className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] active:scale-95 flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold pt-1">
                <span className="text-[#14532D]">55 cm 輕盈</span>
                <span className="px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#CBD5E1] text-[#374151]">
                  紅字警戒：{isMale ? '男 ≥ 90 cm' : '女 ≥ 80 cm'}
                </span>
                <span className="text-[#B91C1C]">125 cm</span>
              </div>
            </div>
          </div>
        )}

        {/* CARD 3: Blood Pressure (Heart Pump Chibi) */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#111827] text-balance">
                第三步：水管噴泉心臟醬
              </h2>
              <p className="text-sm text-[#374151] mt-1.5 leading-relaxed">
                2022 台灣高血壓指引新修訂：居家血壓達 130/80 即需留心
              </p>
            </div>

            <ChibiMascot
              type="heart_pump"
              mood={isBPHigh ? 'danger' : 'happy'}
              comment={
                isBPHigh
                  ? `「哇哇～水管裡的水壓有點偏高（${inputs.systolicBP}/${inputs.diastolicBP} mmHg）！記得少吃重鹹、天天記錄居家 722 血壓喔！」`
                  : `「呼～水管裡的水壓非常平穩舒適（${inputs.systolicBP}/${inputs.diastolicBP} mmHg），心臟醬笑咪咪打卡合格！」`
              }
            />

            <div className="space-y-3.5">
              <TouchSliderControl
                id="input-sbp"
                label="收縮壓（高壓）"
                value={inputs.systolicBP}
                unit="mmHg"
                min={80}
                max={200}
                hint="國健署代謝標準：< 130 mmHg"
                onChange={(v) => update('systolicBP', v)}
              />
              <TouchSliderControl
                id="input-dbp"
                label="舒張壓（低壓）"
                value={inputs.diastolicBP}
                unit="mmHg"
                min={50}
                max={130}
                hint="國健署代謝標準：< 85 mmHg"
                onChange={(v) => update('diastolicBP', v)}
              />
            </div>

            <label className="min-h-[54px] p-4 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] flex items-center justify-between gap-3 cursor-pointer active:bg-[#FEF3C7] transition-colors">
              <span className="text-sm font-bold text-[#111827] leading-snug flex items-start gap-2">
                <Pill className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <span>
                  目前有定時服用降血壓藥物
                  <span className="block text-xs font-medium text-[#4B5563] mt-0.5">
                    依國健署準則，服藥控制中亦計入代謝指標
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={inputs.takesBPMeds}
                onChange={(e) => update('takesBPMeds', e.target.checked)}
                className="w-5 h-5 accent-[#166534] rounded shrink-0"
              />
            </label>
          </div>
        )}

        {/* CARD 4: Glucose (Sugar Fairy Chibi) */}
        {currentStep === 4 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#111827] text-balance">
                第四步：甜甜糖果小精靈
              </h2>
              <p className="text-sm text-[#374151] mt-1.5 leading-relaxed">
                正常空腹血糖應 &lt; 100 mg/dL，100～125 為糖尿病前期
              </p>
            </div>

            <ChibiMascot
              type="sugar_fairy"
              mood={isGlucoseHigh ? 'danger' : 'happy'}
              comment={
                isGlucoseHigh
                  ? `「糖糖堆積在血液裡啦（${inputs.fastingGlucose} mg/dL）！快改喝無糖茶、飯後散步 15 分鐘幫忙開門吧！」`
                  : `「甜度剛剛好（${inputs.fastingGlucose} mg/dL）～胰島素小鑰匙靈活開鎖，細胞活力滿滿！」`
              }
            />

            <div className="well-inset p-5 sm:p-6 rounded-3xl text-center">
              <label
                htmlFor="input-glucose"
                className="text-sm sm:text-base text-[#374151] font-bold block mb-1"
              >
                空腹 8 小時抽血數值
              </label>
              <div className="font-clinical text-4xl sm:text-5xl font-bold text-[#111827] my-2">
                {inputs.fastingGlucose}{' '}
                <span className="text-lg font-semibold text-[#4B5563]">mg/dL</span>
              </div>

              <div className="flex items-center gap-2.5 my-3">
                <button
                  type="button"
                  aria-label="減少空腹血糖"
                  onClick={() => update('fastingGlucose', Math.max(65, inputs.fastingGlucose - 1))}
                  className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] active:scale-95 flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="input-glucose"
                  type="range"
                  min="65"
                  max="220"
                  value={inputs.fastingGlucose}
                  onChange={(e) => update('fastingGlucose', Number(e.target.value))}
                  className="kawaii-slider flex-1"
                />
                <button
                  type="button"
                  aria-label="增加空腹血糖"
                  onClick={() => update('fastingGlucose', Math.min(220, inputs.fastingGlucose + 1))}
                  className="w-11 h-11 shrink-0 rounded-xl bg-[#FFFFFF] border border-[#94A3B8] text-[#374151] active:scale-95 flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold pt-1">
                <span className="text-[#14532D]">70 標準</span>
                <span className="px-3 py-1 rounded-full bg-[#FFFFFF] border border-[#CBD5E1] text-[#374151]">
                  警戒線：≥ 100 mg/dL
                </span>
                <span className="text-[#B91C1C]">≥ 126 糖尿病</span>
              </div>
            </div>

            <label className="min-h-[54px] p-4 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] flex items-center justify-between gap-3 cursor-pointer active:bg-[#FEF3C7] transition-colors">
              <span className="text-sm font-bold text-[#111827] leading-snug flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>目前有定時服用降血糖藥或胰島素</span>
              </span>
              <input
                type="checkbox"
                checked={inputs.takesGlucoseMeds}
                onChange={(e) => update('takesGlucoseMeds', e.target.checked)}
                className="w-5 h-5 accent-[#166534] rounded shrink-0"
              />
            </label>
          </div>
        )}

        {/* CARD 5: Lipids (Sweeper Cat Mascot) */}
        {currentStep === 5 && (
          <div className="space-y-5">
            <div className="text-center">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#111827] text-balance">
                第五步：血管清道夫貓貓
              </h2>
              <p className="text-sm text-[#374151] mt-1.5 leading-relaxed">
                三酸甘油酯是血液多餘油滴，好膽固醇是回收垃圾的清道夫
              </p>
            </div>

            <ChibiMascot
              type="sweeper_cat"
              mood={isLipidHigh ? 'danger' : 'happy'}
              comment={
                isLipidHigh
                  ? `「喵嗚～血管油滴偏多（TG ${inputs.triglycerides}）、或清道夫缺工（HDL ${inputs.hdlCholesterol}）！多吃深海魚跟去散步，貓貓需要支援！」`
                  : `「喵～清道夫隊伍元氣滿滿（HDL ${inputs.hdlCholesterol}），血管掃得乾乾淨淨，完全是模範生喵！」`
              }
            />

            <div className="space-y-3.5">
              <TouchSliderControl
                id="input-tg"
                label="三酸甘油酯 TG"
                value={inputs.triglycerides}
                unit="mg/dL"
                min={40}
                max={380}
                hint="國健署標準：< 150 mg/dL（越低越清爽）"
                onChange={(v) => update('triglycerides', v)}
              />
              <TouchSliderControl
                id="input-hdl"
                label="好膽固醇 HDL-C"
                value={inputs.hdlCholesterol}
                unit="mg/dL"
                min={20}
                max={85}
                hint={`標準保護值：${isMale ? '男 ≥ 40' : '女 ≥ 50'} mg/dL（越高越具保護力）`}
                onChange={(v) => update('hdlCholesterol', v)}
              />
            </div>

            <label className="min-h-[54px] p-4 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] flex items-center justify-between gap-3 cursor-pointer active:bg-[#FEF3C7] transition-colors">
              <span className="text-sm font-bold text-[#111827] flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>目前有定時服用降血脂藥物</span>
              </span>
              <input
                type="checkbox"
                checked={inputs.takesLipidMeds}
                onChange={(e) => update('takesLipidMeds', e.target.checked)}
                className="w-5 h-5 accent-[#166534] rounded shrink-0"
              />
            </label>

            {/* Optional Advanced Drawer */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAdvancedInStep5(!showAdvancedInStep5)}
                className="min-h-[44px] text-sm font-bold text-[#166534] hover:text-[#14532D] py-2 text-left inline-flex items-center gap-1.5"
              >
                {showAdvancedInStep5 ? (
                  <>
                    <ChevronUp className="w-4 h-4 shrink-0" />
                    <span>收合進階生化數值</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 shrink-0" />
                    <span>選填進階數值（總膽固醇、LDL、HbA1c）</span>
                  </>
                )}
              </button>

              {showAdvancedInStep5 && (
                <div className="mt-2 p-4 well-inset rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label
                      htmlFor="input-tc"
                      className="text-sm font-bold text-[#111827] block mb-1.5"
                    >
                      總膽固醇 (mg/dL)
                    </label>
                    <input
                      id="input-tc"
                      type="number"
                      inputMode="numeric"
                      placeholder="如: 195"
                      value={inputs.totalCholesterol || ''}
                      onChange={(e) =>
                        update(
                          'totalCholesterol',
                          e.target.value ? Number(e.target.value) : undefined
                        )
                      }
                      className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#94A3B8] rounded-xl px-3 py-2 text-base font-clinical text-[#111827]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-ldl"
                      className="text-sm font-bold text-[#111827] block mb-1.5"
                    >
                      壞膽固醇 LDL-C
                    </label>
                    <input
                      id="input-ldl"
                      type="number"
                      inputMode="numeric"
                      placeholder="如: 120"
                      value={inputs.ldlCholesterol || ''}
                      onChange={(e) =>
                        update(
                          'ldlCholesterol',
                          e.target.value ? Number(e.target.value) : undefined
                        )
                      }
                      className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#94A3B8] rounded-xl px-3 py-2 text-base font-clinical text-[#111827]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-hba1c"
                      className="text-sm font-bold text-[#111827] block mb-1.5"
                    >
                      糖化血色素 HbA1c (%)
                    </label>
                    <input
                      id="input-hba1c"
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      placeholder="如: 5.4"
                      value={inputs.hba1c || ''}
                      onChange={(e) =>
                        update('hba1c', e.target.value ? Number(e.target.value) : undefined)
                      }
                      className="w-full min-h-[44px] bg-[#FFFFFF] border border-[#94A3B8] rounded-xl px-3 py-2 text-base font-clinical text-[#111827]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons - Full Touch Ergonomics */}
        <div className="flex items-center justify-between gap-3 mt-7 pt-5 border-t border-[#E2E8F0]">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              className="min-h-[48px] px-4 sm:px-5 text-sm sm:text-base font-bold text-[#374151] bg-[#F1F5F9] hover:bg-[#E2E8F0] active:scale-[0.98] rounded-2xl border border-[#CBD5E1] transition-all flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>上一題</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={handleNext}
            className="min-h-[48px] flex-1 sm:flex-none px-5 sm:px-7 text-sm sm:text-base font-bold text-white bg-[#166534] hover:bg-[#14532D] active:scale-[0.98] rounded-2xl transition-all shadow-[0_6px_16px_-6px_rgba(78,122,46,0.5)] flex items-center justify-center gap-2 group whitespace-nowrap"
          >
            <span>
              {currentStep === totalSteps ? '查看我的手帳診斷頁' : '下一題筆記'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
