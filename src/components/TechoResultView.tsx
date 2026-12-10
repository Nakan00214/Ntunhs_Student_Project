import React, { useState, useEffect, useRef } from 'react';
import {
  HealthInputs,
  MetabolicSyndromeResult,
  MetricEvaluation,
  LifestylePrescription,
  RadarDataPoint,
} from '../types/health';
import { calculateBMI } from '../utils/healthCalculator';
import { MealSlotKey, pickNextMealSwap } from '../constants/mealSwapsBank';
import { ChibiMascot } from './ChibiMascot';
import { Stethoscope, FileDown, RotateCcw, RefreshCw } from 'lucide-react';

interface TechoResultViewProps {
  inputs: HealthInputs;
  result: MetabolicSyndromeResult;
  metrics: MetricEvaluation[];
  radarData: RadarDataPoint[];
  prescription: LifestylePrescription;
  onMealSwapsChange?: (swaps: LifestylePrescription['dietPlan']['mealSwaps']) => void;
  onRetakeQuiz: () => void;
  onPrintReport: () => void;
  onOpenGuidelines: () => void;
}

export const TechoResultView: React.FC<TechoResultViewProps> = ({
  inputs,
  result,
  radarData,
  prescription,
  onMealSwapsChange,
  onRetakeQuiz,
  onPrintReport,
}) => {
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);
  const [checkedDays, setCheckedDays] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);

  const slotOrder: MealSlotKey[] = ['breakfast', 'lunch', 'dinner'];
  const slotBtnLabels = ['換一個早餐方案', '換一個午餐方案', '換一個晚餐方案'];
  const [activeMealSwaps, setActiveMealSwaps] = useState(() =>
    prescription.dietPlan.mealSwaps.map((item, idx) => ({
      ...item,
      swapId: `init_${idx}`,
    }))
  );
  const seenSwapIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const initial = prescription.dietPlan.mealSwaps.map((item, idx) => ({
      ...item,
      swapId: `init_${idx}`,
    }));
    setActiveMealSwaps(initial);
  }, [prescription]);

  const handleSwapSingleMeal = (idx: number) => {
    const slotKey = slotOrder[idx] ?? 'lunch';
    const currentId = activeMealSwaps[idx]?.swapId;
    const next = pickNextMealSwap(slotKey, seenSwapIdsRef.current, currentId);
    setActiveMealSwaps((prev) => {
      const updated = prev.map((item, i) =>
        i === idx
          ? {
              meal: next.meal,
              avoid: next.avoid,
              replaceWith: next.replaceWith,
              reason: next.reason,
              swapId: next.id,
            }
          : item
      );
      onMealSwapsChange?.(
        updated.map(({ meal, avoid, replaceWith, reason }) => ({
          meal,
          avoid,
          replaceWith,
          reason,
        }))
      );
      return updated;
    });
  };

  const handleSwapAllMeals = () => {
    setActiveMealSwaps((prev) => {
      const updated = prev.map((item, idx) => {
        const slotKey = slotOrder[idx] ?? 'lunch';
        const next = pickNextMealSwap(slotKey, seenSwapIdsRef.current, item.swapId);
        return {
          meal: next.meal,
          avoid: next.avoid,
          replaceWith: next.replaceWith,
          reason: next.reason,
          swapId: next.id,
        };
      });
      onMealSwapsChange?.(
        updated.map(({ meal, avoid, replaceWith, reason }) => ({
          meal,
          avoid,
          replaceWith,
          reason,
        }))
      );
      return updated;
    });
  };

  const toggleDay = (idx: number) => {
    setCheckedDays((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  // SVG Radar Coordinates for 5 axes with generous label space on mobile
  const size = 340;
  const center = size / 2;
  const radius = 98;
  const totalAxes = radarData.length;

  const getCoordinates = (index: number, val: number) => {
    const angle = (Math.PI * 2 * index) / totalAxes - Math.PI / 2;
    const r = (val / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  const userPoints = radarData
    .map((pt, i) => {
      const { x, y } = getCoordinates(i, Math.min(100, Math.max(15, pt.value)));
      return `${x},${y}`;
    })
    .join(' ');

  const emojiIcons = ['🍙', '🚰', '🍬', '🧈', '🧹'];
  const weekDays = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
  const completedCount = checkedDays.filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Top Header Card (Techo Cover) */}
      <div className="relative bg-white rounded-3xl p-5 sm:p-8 border-2 border-[#EADFC9] shadow-sm techo-paper overflow-hidden">
        {/* Top Washi Tape */}
        <div className="absolute -top-3.5 left-6 sm:left-10 w-24 sm:w-28 h-6 washi-tape-sakura rounded-xs rotate-[2deg]" />
        <div className="absolute -top-3.5 right-6 sm:right-10 w-24 sm:w-28 h-6 washi-tape-matcha rounded-xs rotate-[-1deg]" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b-2 border-[#FAF5EE] pt-1">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#7D6B58]">
              <span className="font-black text-[#4B682E]">🌸 生活健康診斷卡</span>
              <span aria-hidden="true">·</span>
              <span>
                {inputs.gender === 'male' ? '男性' : '女性'} · {inputs.age} 歲 · BMI{' '}
                <span className="font-mono tabular-nums font-bold">{bmiInfo.bmi}</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-[#3E3228] tracking-tight leading-snug text-balance">
              {result.overallStatusTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#5D4E37] max-w-xl leading-relaxed">
              {result.overallSummary}
            </p>
          </div>

          {/* Japanese Hanko Seal Stamp */}
          <div className="shrink-0 flex flex-row sm:flex-col items-center justify-between sm:items-end gap-2 bg-[#FAF5EE] sm:bg-transparent p-3 sm:p-0 rounded-2xl">
            <div
              className={`kawaii-stamp px-4 py-2 text-xs sm:text-sm whitespace-nowrap ${
                result.overallStatus === 'normal'
                  ? 'border-[#7BA23F] text-[#4B682E] bg-[#E2EAC8]/50'
                  : result.overallStatus === 'warning'
                  ? 'border-[#E89B51] text-[#C87624] bg-[#FFF3D2]'
                  : 'border-[#E08A9E] text-[#B84A66] bg-[#FDE8E9]'
              }`}
            >
              {result.overallStatus === 'normal' && '💮 大へんよくできました'}
              {result.overallStatus === 'warning' && '⚠️ 前期注意・逆轉期'}
              {result.overallStatus === 'danger' && '🔍 要再検査・代謝症候群'}
            </div>
            <div className="text-xs sm:text-sm font-mono tabular-nums font-bold text-[#6B5A4B]">
              國健署指標：{result.criteriaMetCount} / 5 項
            </div>
          </div>
        </div>

        {/* Doctor Shiba Mascot Commentary */}
        <div className="pt-4">
          <ChibiMascot
            type="doctor_shiba"
            mood={
              result.overallStatus === 'normal'
                ? 'happy'
                : result.overallStatus === 'warning'
                ? 'warning'
                : 'danger'
            }
            comment={
              result.isDiagnosed
                ? `「柴犬小醫師報告：目前符合 ${result.criteriaMetCount} 項代謝症候群指標。國健署統計顯示，從減醣控油與每週快走 150 分鐘做起，超過五成能在 1～2 年內重獲健康！建議 1 個月內至家醫科或新陳代謝科諮詢收案唷！」`
                : result.criteriaMetCount > 0
                ? `「柴犬小醫師報告：目前有 ${result.criteriaMetCount} 項邊緣指標在提醒我們。現在正是『生活型態黃金逆轉期』，少喝含糖飲、飯後散步，很容易就能回到全綠達標唷！」`
                : `「太厲害啦！各項體檢指標全數合格維持！柴犬小醫師為您蓋上最高榮譽的櫻花合格大章，請繼續保持規律運動與美味元氣便當唷！」`
            }
          />
        </div>

        {/* 5 Criteria Stamp Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 pt-4">
          {radarData.map((pt, idx) => {
            const isDanger = pt.status === 'danger';
            return (
              <div
                key={pt.shortAxis}
                className={`p-3.5 rounded-2xl border-2 text-center transition-all ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isDanger
                    ? 'bg-[#FDE8E9] border-[#F4A7B9] text-[#9A2C46]'
                    : 'bg-[#FAF5EE] border-[#EBE4D8] text-[#3E3228]'
                }`}
              >
                <div className="flex sm:flex-col items-center justify-center gap-1.5 sm:gap-0.5 mb-1">
                  <span className="text-lg">{emojiIcons[idx]}</span>
                  <span className="text-xs sm:text-sm text-[#5D4E37] font-bold">
                    {pt.shortAxis}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-base sm:text-lg font-black">
                  {pt.actualValue}{' '}
                  <span className="text-xs font-semibold text-[#7D6B58]">{pt.unit}</span>
                </div>
                <div className="text-xs font-black mt-1">
                  {isDanger ? '⚠️ 超標需調整' : '💮 達標合格'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout: Star Radar & Relative Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        {/* Radar Star Chart */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper flex flex-col items-center justify-between">
          <div className="w-full mb-2">
            <h2 className="text-base sm:text-lg font-black text-[#3E3228]">
              🌟 暖心五角特質星圖
            </h2>
            <p className="text-xs sm:text-sm text-[#7D6B58] mt-0.5">
              粉紅虛線為國健署警戒門檻（50%），線內為安全舒適圈
            </p>
          </div>

          <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center my-1">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full overflow-visible select-none"
            >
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
                    stroke={level === 50 ? '#E08A9E' : '#EADFC9'}
                    strokeWidth={level === 50 ? '2' : '1'}
                    strokeDasharray={level === 50 ? '4 3' : undefined}
                    opacity={level === 50 ? 0.9 : 0.65}
                  />
                );
              })}

              <polygon
                points={userPoints}
                fill={result.isDiagnosed ? '#F4A7B9' : '#C3D899'}
                fillOpacity="0.4"
                stroke={result.isDiagnosed ? '#E08A9E' : '#7BA23F'}
                strokeWidth="2.5"
              />

              {radarData.map((pt, i) => {
                const { x, y } = getCoordinates(i, Math.min(100, Math.max(15, pt.value)));
                const labelCoord = getCoordinates(i, 134);
                const isDanger = pt.status === 'danger';

                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r="5"
                      fill={isDanger ? '#E08A9E' : '#7BA23F'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y - 6}
                      textAnchor="middle"
                      fontSize="13.5"
                      className="font-black fill-[#3E3228]"
                    >
                      {pt.shortAxis}
                    </text>
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y + 11}
                      textAnchor="middle"
                      fontSize="12.5"
                      className={`font-mono font-bold ${
                        isDanger ? 'fill-[#B84A66]' : 'fill-[#4B682E]'
                      }`}
                    >
                      {pt.actualValue}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="w-full flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#6B5A4B] pt-2 border-t border-[#FAF5EE]">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#C3D899] inline-block" />
              <span>抹茶綠安全區</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#E08A9E] inline-block" />
              <span>國健署警戒線</span>
            </span>
          </div>
        </div>

        {/* 2022-2026 Taiwan MOHW Risk Multipliers */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#3E3228] mb-1.5">
              📈 衛福部國健署：共病風險倍數
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5A4B] mb-4 leading-relaxed">
              依據國民營養健康調查，若代謝症候群未及早改善，未來罹患重大慢性病之倍率：
            </p>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm text-[#5D4E37] font-bold">糖尿病風險</div>
                <div
                  className={`text-2xl sm:text-3xl font-mono tabular-nums font-black my-1 ${
                    result.isDiagnosed ? 'text-[#B84A66]' : 'text-[#3E3228]'
                  }`}
                >
                  {result.relativeRisks.diabetes} 倍
                </div>
                <div className="text-xs text-[#7D6B58]">胰島素阻抗累積</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm text-[#5D4E37] font-bold">高血壓風險</div>
                <div
                  className={`text-2xl sm:text-3xl font-mono tabular-nums font-black my-1 ${
                    result.isDiagnosed ? 'text-[#B84A66]' : 'text-[#3E3228]'
                  }`}
                >
                  {result.relativeRisks.hypertension} 倍
                </div>
                <div className="text-xs text-[#7D6B58]">血管彈性衰退</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm text-[#5D4E37] font-bold">高血脂風險</div>
                <div
                  className={`text-2xl sm:text-3xl font-mono tabular-nums font-black my-1 ${
                    result.isDiagnosed ? 'text-[#B84A66]' : 'text-[#3E3228]'
                  }`}
                >
                  {result.relativeRisks.hyperlipidemia} 倍
                </div>
                <div className="text-xs text-[#7D6B58]">三酸甘油酯過量</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm text-[#5D4E37] font-bold">心臟病與中風</div>
                <div
                  className={`text-2xl sm:text-3xl font-mono tabular-nums font-black my-1 ${
                    result.isDiagnosed ? 'text-[#B84A66]' : 'text-[#3E3228]'
                  }`}
                >
                  {result.relativeRisks.cardiovascular} 倍
                </div>
                <div className="text-xs text-[#7D6B58]">動脈硬化斑塊</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#FAF5EE] text-xs sm:text-sm text-[#4B682E] font-bold leading-relaxed">
            🌱 衛福部鼓勵：只要體重減輕 5% 搭配低鹽少油，超過 50% 可完全脫離紅字！
          </div>
        </div>
      </div>

      {/* Bento Meal Swap Rx */}
      <div className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-4">
        <div className="pb-3 border-b-2 border-[#FAF5EE] flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-xl font-black text-[#3E3228]">
                🍱 日系手帳元氣便當：一日三餐替換方
              </h2>
              <span className="text-xs font-bold text-[#4B682E]">· 得舒飲食 DASH 原則</span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B5A4B] mt-1">
              美味吃飽不挨餓！把外食高鈉地雷換成元氣料理，不喜歡這組也可以隨時點下方按鈕換方案
            </p>
          </div>
          <button
            type="button"
            onClick={handleSwapAllMeals}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FFF6EB] hover:bg-[#FCECD8] border-2 border-[#F6D3AC] text-xs sm:text-sm font-black text-[#A85F18] transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>三餐全部換一組</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeMealSwaps.map((item, idx) => (
            <div
              key={`${idx}_${item.swapId}`}
              className="p-4 rounded-2xl bg-[#FAF5EE] border-2 border-[#EBE4D8] flex flex-col justify-between"
            >
              <div>
                <div className="text-sm sm:text-base font-black text-[#4B682E] mb-2.5 flex items-center gap-1.5">
                  <span className="text-base">🍱</span>
                  <span>{item.meal}</span>
                </div>
                <div className="space-y-2.5 text-sm leading-relaxed">
                  <div className="bg-[#FDE8E9] p-3 rounded-xl text-[#8A233C] border border-[#F4A7B9]">
                    <span className="font-black block text-xs text-[#B84A66] mb-0.5">
                      ❌ 少吃地雷
                    </span>
                    {item.avoid}
                  </div>
                  <div className="bg-[#E2EAC8] p-3 rounded-xl text-[#2F451C] border border-[#C3D899]">
                    <span className="font-black block text-xs text-[#4B682E] mb-0.5">
                      🌸 元氣替換
                    </span>
                    {item.replaceWith}
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#EBE4D8] space-y-3">
                <div className="text-xs sm:text-sm text-[#6B5A4B] leading-relaxed">
                  💡 {item.reason}
                </div>
                <button
                  type="button"
                  onClick={() => handleSwapSingleMeal(idx)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-[#E2EAC8]/60 border-2 border-[#C3D899] text-xs sm:text-sm font-black text-[#4B682E] transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>{slotBtnLabels[idx] || '換一個替換方案'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 722 Blood Pressure Stamp Diary */}
      <div className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-4">
        <div className="pb-3 border-b-2 border-[#FAF5EE]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-xl font-black text-[#3E3228]">
              🐾 居家血壓「722 原則」肉球打卡簿
            </h2>
            <span className="text-xs font-bold text-[#C87624]">· 2022 台灣高血壓指引</span>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5A4B] mt-1">
            消除醫院白袍緊張！連續 7 天在家早晚量測，記錄最真實的血管彈性
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8] flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-black font-mono text-[#5A7A3A] shrink-0">7</div>
            <div>
              <div className="text-sm font-black text-[#3E3228]">連續量測 7 天</div>
              <div className="text-xs sm:text-sm text-[#6B5A4B] mt-0.5">
                取得完整一週真實基準線
              </div>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8] flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-black font-mono text-[#C87624] shrink-0">2</div>
            <div>
              <div className="text-sm font-black text-[#3E3228]">每天早晚 2 回</div>
              <div className="text-xs sm:text-sm text-[#6B5A4B] mt-0.5">
                早晨起床排尿後、夜間睡前
              </div>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8] flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-black font-mono text-[#B84A66] shrink-0">2</div>
            <div>
              <div className="text-sm font-black text-[#3E3228]">每回量測 2 遍</div>
              <div className="text-xs sm:text-sm text-[#6B5A4B] mt-0.5">
                間隔 1 分鐘量兩次取平均
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Mobile-Friendly Paw Stamp Grid */}
        <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-sm font-black text-[#3E3228]">
              點擊日期蓋上肉球章（已打卡 {completedCount} / 7 天）
            </span>
            <span className="text-xs text-[#7D6B58]">匯出 MD 檔保存或帶至診所超方便</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center">
            {weekDays.map((day, i) => {
              const stamped = checkedDays[i];
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(i)}
                  aria-pressed={stamped}
                  className={`min-h-[68px] p-2 rounded-2xl border-2 transition-all active:scale-95 flex flex-col items-center justify-center ${
                    stamped
                      ? 'bg-[#E2EAC8] border-[#7BA23F] text-[#395023]'
                      : 'bg-white border-[#E8E2D5] text-[#5D4E37] hover:bg-[#FFF8EE]'
                  }`}
                >
                  <span className="font-black text-sm">{day}</span>
                  <span className="text-base mt-1 leading-none">
                    {stamped ? '🐾' : '○'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Footer Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#FAF5EE] border-2 border-[#EBE4D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm sm:text-base font-black text-[#3E3228] flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-[#5A7A3A] shrink-0" />
            <span>
              建議門診諮詢：{prescription.consultationGuide.recommendedDepartments.join('、')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5A4B] leading-relaxed">
            看診請攜帶健檢報告書，並可向基層醫師詢問加入衛福部「代謝症候群防治計畫」生活管理！
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRetakeQuiz}
            className="min-h-[48px] px-4 text-sm font-black text-[#5D4E37] bg-white rounded-2xl border-2 border-[#EBE4D8] hover:bg-[#F3EFE6] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>修改測驗數值</span>
          </button>

          <button
            type="button"
            onClick={onPrintReport}
            className="min-h-[48px] px-5 text-sm font-black text-white bg-[#7BA23F] hover:bg-[#688D32] active:scale-[0.98] rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>匯出 MD 生活手帳</span>
          </button>
        </div>
      </div>
    </div>
  );
};
