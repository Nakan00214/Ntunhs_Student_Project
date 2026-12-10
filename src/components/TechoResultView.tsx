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
import {
  Stethoscope,
  FileDown,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  UtensilsCrossed,
  HeartPulse,
  Compass,
  Sparkles,
  Lightbulb,
  XCircle,
  Sprout,
  Ruler,
  Droplet,
  Flame,
  ShieldCheck,
} from 'lucide-react';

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

  const criteriaIcons = [Ruler, HeartPulse, Droplet, Flame, ShieldCheck];
  const weekDays = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
  const completedCount = checkedDays.filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-6 sm:space-y-8">
      {/* Top Header Card (Techo Cover) */}
      <div className="journal-sheet rounded-3xl p-5 sm:p-8 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-[#EFE7D8]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#786757]">
              <span className="inline-flex items-center gap-1 font-bold text-[#4E7A2E] bg-[#E7F0DC] px-2.5 py-0.5 rounded-full border border-[#BED4A4]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>生活健康診斷卡</span>
              </span>
              <span>
                {inputs.gender === 'male' ? '男性' : '女性'} · {inputs.age} 歲 · BMI{' '}
                <span className="font-clinical font-bold text-[#2B221B]">{bmiInfo.bmi}</span>
              </span>
            </div>
            <h1 className="font-editorial text-xl sm:text-3xl font-bold text-[#2B221B] leading-snug text-balance">
              {result.overallStatusTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#5B4C3E] max-w-xl leading-relaxed">
              {result.overallSummary}
            </p>
          </div>

          {/* Japanese Hanko Seal Stamp */}
          <div className="shrink-0 flex flex-col items-center sm:items-end gap-2 bg-[#F4EDE1] sm:bg-transparent p-3.5 sm:p-0 rounded-2xl">
            <div
              className={`kawaii-stamp px-4 py-2 text-xs sm:text-sm whitespace-nowrap ${
                result.overallStatus === 'normal'
                  ? 'border-[#4E7A2E] text-[#3F6523] bg-[#E7F0DC]/80'
                  : result.overallStatus === 'warning'
                  ? 'border-[#C46B14] text-[#9A510B] bg-[#FFF4DF]'
                  : 'border-[#C23B55] text-[#A82E46] bg-[#FDF0F2]'
              }`}
            >
              {result.overallStatus === 'normal' && '大へんよくできました'}
              {result.overallStatus === 'warning' && '前期注意・逆轉期'}
              {result.overallStatus === 'danger' && '要再検査・代謝症候群'}
            </div>
            <div className="text-xs sm:text-sm font-clinical font-bold text-[#5B4C3E] whitespace-nowrap">
              國健署指標：{result.criteriaMetCount} / 5 項
            </div>
          </div>
        </div>

        {/* Doctor Shiba Mascot Commentary */}
        <div className="pt-5">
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
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 pt-5">
          {radarData.map((pt, idx) => {
            const isDanger = pt.status === 'danger';
            const Icon = criteriaIcons[idx] ?? ShieldCheck;
            return (
              <div
                key={pt.shortAxis}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isDanger
                    ? 'bg-[#FDF0F2] border-[#F0B1BE] text-[#9A233D]'
                    : 'bg-[#F4EDE1]/85 border-[#E7DEC9] text-[#2B221B]'
                }`}
              >
                <div className="flex sm:flex-col items-center justify-center gap-1.5 sm:gap-1 mb-1">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isDanger ? 'text-[#C23B55]' : 'text-[#4E7A2E]'
                    }`}
                  />
                  <span className="text-xs sm:text-sm text-[#5B4C3E] font-bold">
                    {pt.shortAxis}
                  </span>
                </div>
                <div className="font-clinical text-lg font-bold">
                  {pt.actualValue}{' '}
                  <span className="text-xs font-semibold text-[#786757]">{pt.unit}</span>
                </div>
                <div
                  className={`text-xs font-bold mt-1 inline-flex items-center justify-center gap-1 ${
                    isDanger ? 'text-[#A82E46]' : 'text-[#3F6523]'
                  }`}
                >
                  {isDanger ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>超標需調整</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>達標合格</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Layout: Star Radar & Relative Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        {/* Radar Star Chart */}
        <div className="techo-paper rounded-3xl p-5 sm:p-6 border border-[#E7DEC9] flex flex-col items-center justify-between">
          <div className="w-full mb-2">
            <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#4E7A2E] shrink-0" />
              <span>暖心五角特質星圖</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#786757] mt-0.5">
              虛線為國健署警戒門檻（50%），線內為安全區；菱形標記代表超標紅字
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
                    stroke={level === 50 ? '#C23B55' : '#E7DEC9'}
                    strokeWidth={level === 50 ? '1.8' : '1'}
                    strokeDasharray={level === 50 ? '5 4' : undefined}
                    opacity={level === 50 ? 0.85 : 0.75}
                  />
                );
              })}

              <polygon
                points={userPoints}
                fill={result.isDiagnosed ? '#C23B55' : '#4E7A2E'}
                fillOpacity="0.16"
                stroke={result.isDiagnosed ? '#C23B55' : '#4E7A2E'}
                strokeWidth="2.5"
              />

              {radarData.map((pt, i) => {
                const { x, y } = getCoordinates(i, Math.min(100, Math.max(15, pt.value)));
                const labelCoord = getCoordinates(i, 134);
                const isDanger = pt.status === 'danger';

                return (
                  <g key={i}>
                    {isDanger ? (
                      <polygon
                        points={`${x},${y - 6.5} ${x + 6.5},${y} ${x},${y + 6.5} ${x - 6.5},${y}`}
                        fill="#C23B55"
                        stroke="#FFFDF9"
                        strokeWidth="2"
                      />
                    ) : (
                      <circle
                        cx={x}
                        cy={y}
                        r="5"
                        fill="#4E7A2E"
                        stroke="#FFFDF9"
                        strokeWidth="2"
                      />
                    )}
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y - 6}
                      textAnchor="middle"
                      fontSize="13.5"
                      className="font-bold fill-[#2B221B]"
                    >
                      {pt.shortAxis}
                    </text>
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y + 11}
                      textAnchor="middle"
                      fontSize="12.5"
                      className={`font-clinical font-bold ${
                        isDanger ? 'fill-[#A82E46]' : 'fill-[#3F6523]'
                      }`}
                    >
                      {pt.actualValue}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="w-full flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#5B4C3E] pt-2.5 border-t border-[#EFE7D8]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4E7A2E] inline-block" />
              <span>達標指標</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-[#C23B55] inline-block" />
              <span>超標紅字</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-[#C23B55] inline-block" />
              <span>國健署警戒線</span>
            </span>
          </div>
        </div>

        {/* 2022-2026 Taiwan MOHW Risk Multipliers */}
        <div className="techo-paper rounded-3xl p-5 sm:p-6 border border-[#E7DEC9] flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B] mb-1.5 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#C23B55] shrink-0" />
              <span>衛福部國健署：共病風險倍數</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5B4C3E] mb-4 leading-relaxed">
              依據國民營養健康調查，若代謝症候群未及早改善，未來罹患重大慢性病之倍率：
            </p>

            <div className="grid grid-cols-2 gap-3 text-center">
              {[
                {
                  title: '糖尿病風險',
                  val: result.relativeRisks.diabetes,
                  sub: '胰島素阻抗累積',
                },
                {
                  title: '高血壓風險',
                  val: result.relativeRisks.hypertension,
                  sub: '血管彈性衰退',
                },
                {
                  title: '高血脂風險',
                  val: result.relativeRisks.hyperlipidemia,
                  sub: '三酸甘油酯過量',
                },
                {
                  title: '心臟病與中風',
                  val: result.relativeRisks.cardiovascular,
                  sub: '動脈硬化斑塊',
                },
              ].map((risk) => (
                <div
                  key={risk.title}
                  className="p-3.5 rounded-2xl well-inset"
                >
                  <div className="text-xs sm:text-sm text-[#5B4C3E] font-bold">{risk.title}</div>
                  <div
                    className={`text-2xl sm:text-3xl font-clinical font-bold my-1 ${
                      result.isDiagnosed ? 'text-[#C23B55]' : 'text-[#2B221B]'
                    }`}
                  >
                    {risk.val} 倍
                  </div>
                  <div className="text-xs text-[#786757]">{risk.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#EFE7D8] text-xs sm:text-sm text-[#3F6523] font-bold leading-relaxed flex items-start gap-2">
            <Sprout className="w-4 h-4 shrink-0 mt-0.5 text-[#4E7A2E]" />
            <span>衛福部鼓勵：只要體重減輕 5% 搭配低鹽少油，超過 50% 可完全脫離紅字！</span>
          </div>
        </div>
      </div>

      {/* Bento Meal Swap Rx */}
      <div className="journal-sheet rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="pb-3.5 border-b border-[#EFE7D8] flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-base sm:text-xl font-bold text-[#2B221B] flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-[#4E7A2E] shrink-0" />
                <span>日系手帳元氣便當：一日三餐替換方</span>
              </h2>
              <span className="text-xs font-bold text-[#3F6523] bg-[#E7F0DC] px-2.5 py-0.5 rounded-full border border-[#BED4A4]">
                得舒飲食 DASH 原則
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5B4C3E] mt-1.5">
              美味吃飽不挨餓！把外食高鈉地雷換成元氣料理，不喜歡這組也可以隨時點下方按鈕換方案
            </p>
          </div>
          <button
            type="button"
            onClick={handleSwapAllMeals}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFF4DF] hover:bg-[#FBE7C3] border border-[#F2CB87] text-xs sm:text-sm font-bold text-[#9A510B] transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>三餐全部換一組</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeMealSwaps.map((item, idx) => (
            <div
              key={`${idx}_${item.swapId}`}
              className="p-4 rounded-2xl well-inset flex flex-col justify-between"
            >
              <div>
                <div className="text-sm sm:text-base font-editorial font-bold text-[#3F6523] mb-3 flex items-center justify-between gap-1.5">
                  <span>{item.meal}</span>
                  <span className="text-[11px] font-sans font-bold text-[#786757] bg-[#FFFDF9] px-2 py-0.5 rounded-md border border-[#E7DEC9]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="space-y-2.5 text-sm leading-relaxed">
                  <div className="bg-[#FDF0F2] p-3 rounded-xl text-[#8F1F38] border border-[#F0B1BE]">
                    <span className="font-bold flex items-center gap-1 text-xs text-[#A82E46] mb-1">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>少吃地雷</span>
                    </span>
                    {item.avoid}
                  </div>
                  <div className="bg-[#E7F0DC] p-3 rounded-xl text-[#243E14] border border-[#BED4A4]">
                    <span className="font-bold flex items-center gap-1 text-xs text-[#3F6523] mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>元氣替換</span>
                    </span>
                    {item.replaceWith}
                  </div>
                </div>
              </div>
              <div className="mt-3.5 pt-3 border-t border-[#E7DEC9] space-y-3">
                <div className="text-xs sm:text-sm text-[#5B4C3E] leading-relaxed flex items-start gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#C46B14] shrink-0 mt-1" />
                  <span>{item.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwapSingleMeal(idx)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FFFDF9] hover:bg-[#E7F0DC]/65 border border-[#BED4A4] text-xs sm:text-sm font-bold text-[#3F6523] transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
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
      <div className="techo-paper rounded-3xl p-5 sm:p-8 border border-[#E7DEC9] space-y-5">
        <div className="pb-3.5 border-b border-[#EFE7D8]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-editorial text-base sm:text-xl font-bold text-[#2B221B] flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#C23B55] shrink-0" />
              <span>居家血壓「722 原則」打卡簿</span>
            </h2>
            <span className="text-xs font-bold text-[#9A510B] bg-[#FFF4DF] px-2.5 py-0.5 rounded-full border border-[#F2CB87]">
              2022 台灣高血壓指引
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5B4C3E] mt-1.5">
            消除醫院白袍緊張！連續 7 天在家早晚量測，記錄最真實的血管彈性
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-clinical text-[#4E7A2E] shrink-0">7</div>
            <div>
              <div className="text-sm font-bold text-[#2B221B]">連續量測 7 天</div>
              <div className="text-xs sm:text-sm text-[#5B4C3E] mt-0.5">
                取得完整一週真實基準線
              </div>
            </div>
          </div>
          <div className="p-4 rounded-2xl well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-clinical text-[#C46B14] shrink-0">2</div>
            <div>
              <div className="text-sm font-bold text-[#2B221B]">每天早晚 2 回</div>
              <div className="text-xs sm:text-sm text-[#5B4C3E] mt-0.5">
                早晨起床排尿後、夜間睡前
              </div>
            </div>
          </div>
          <div className="p-4 rounded-2xl well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-clinical text-[#C23B55] shrink-0">2</div>
            <div>
              <div className="text-sm font-bold text-[#2B221B]">每回量測 2 遍</div>
              <div className="text-xs sm:text-sm text-[#5B4C3E] mt-0.5">
                間隔 1 分鐘量兩次取平均
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Mobile-Friendly Paw Stamp Grid */}
        <div className="p-4 rounded-2xl well-inset">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-sm font-bold text-[#2B221B]">
              點擊日期蓋上打卡章（已完成{' '}
              <span className="font-clinical text-[#4E7A2E]">{completedCount}</span> / 7 天）
            </span>
            <span className="text-xs text-[#786757]">可匯出 MD 檔保存或帶至門診</span>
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
                  className={`min-h-[68px] p-2 rounded-2xl border transition-all active:scale-95 flex flex-col items-center justify-center ${
                    stamped
                      ? 'bg-[#E7F0DC] border-[#4E7A2E] text-[#2F4E1B] shadow-2xs'
                      : 'bg-[#FFFDF9] border-[#E7DEC9] text-[#5B4C3E] hover:bg-[#FFF9EE]'
                  }`}
                >
                  <span className="font-bold text-sm">{day}</span>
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
      <div className="p-5 sm:p-6 rounded-3xl techo-paper border border-[#E7DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm sm:text-base font-bold text-[#2B221B] flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-[#4E7A2E] shrink-0" />
            <span>
              建議門診諮詢：{prescription.consultationGuide.recommendedDepartments.join('、')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5B4C3E] leading-relaxed">
            看診請攜帶健檢報告書，並可向基層醫師詢問加入衛福部「代謝症候群防治計畫」生活管理！
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRetakeQuiz}
            className="min-h-[48px] px-4 text-sm font-bold text-[#5B4C3E] bg-[#F4EDE1] rounded-2xl border border-[#E7DEC9] hover:bg-[#EAE0CE] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>修改測驗數值</span>
          </button>

          <button
            type="button"
            onClick={onPrintReport}
            className="min-h-[48px] px-5 text-sm font-bold text-white bg-[#4E7A2E] hover:bg-[#3F6523] active:scale-[0.98] rounded-2xl transition-all flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-6px_rgba(78,122,46,0.5)] whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>匯出 MD 生活手帳</span>
          </button>
        </div>
      </div>
    </div>
  );
};
