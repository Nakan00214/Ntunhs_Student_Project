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

  // SVG Radar Coordinates for 5 axes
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
      {/* Top Guild Appraisal Card */}
      <div className="journal-sheet rounded-xl p-5 sm:p-8 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b-2 border-[#26325C]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#93A0C8]">
              <span className="inline-flex items-center gap-1 font-bold text-[#FFE599] bg-[#3B2D13] px-2.5 py-0.5 rounded-sm border border-[#F7C352]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>公會體質鑑定書</span>
              </span>
              <span>
                {inputs.gender === 'male' ? '男性' : '女性'} · {inputs.age} 歲 · BMI{' '}
                <span className="font-clinical font-bold text-[#FFF7DF]">{bmiInfo.bmi}</span>
              </span>
            </div>
            <h1 className="font-editorial text-xl sm:text-3xl font-bold text-[#FFF7DF] leading-snug text-balance">
              {result.overallStatusTitle}
            </h1>
            <p className="text-sm sm:text-base text-[#CBD3EC] max-w-xl leading-relaxed">
              {result.overallSummary}
            </p>
          </div>

          {/* 16-Bit RPG Rank Stamp */}
          <div className="shrink-0 flex flex-col items-center sm:items-end gap-2 bg-[#0D1329] sm:bg-transparent p-3.5 sm:p-0 rounded-lg border border-[#2C3B6B] sm:border-0">
            <div
              className={`kawaii-stamp px-4 py-2 text-xs sm:text-sm whitespace-nowrap ${
                result.overallStatus === 'normal'
                  ? 'border-[#38D98A] text-[#6CF0AD] bg-[#103527]'
                  : result.overallStatus === 'warning'
                  ? 'border-[#F7C352] text-[#FFE599] bg-[#3A2910]'
                  : 'border-[#FF5C77] text-[#FF9FB0] bg-[#3C1323]'
              }`}
            >
              {result.overallStatus === 'normal' && 'RANK S・體質全綠通關'}
              {result.overallStatus === 'warning' && 'CAUTION・黃金逆轉期'}
              {result.overallStatus === 'danger' && 'BOSS ALERT・代謝症候群'}
            </div>
            <div className="text-xs sm:text-sm font-clinical font-bold text-[#CBD3EC] whitespace-nowrap">
              國健署指標：{result.criteriaMetCount} / 5 項
            </div>
          </div>
        </div>

        {/* Doctor Shiba Companion Dialogue */}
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
                ? `「柴犬公會醫師報告：目前觸發 ${result.criteriaMetCount} 項代謝症候群警戒。國健署統計顯示，從減醣控油與每週快走 150 分鐘做起，超過五成能在 1～2 年內逆轉回綠！建議 1 個月內至家醫科或新陳代謝科諮詢收案唷！」`
                : result.criteriaMetCount > 0
                ? `「柴犬公會醫師報告：目前有 ${result.criteriaMetCount} 項邊緣指標正在閃黃燈。現在正是『生活型態黃金逆轉期』，少喝含糖飲、飯後散步，就能迅速回復全綠狀態！」`
                : `「太強啦！各項體檢數值全數達標通關！柴犬小醫師頒發最高榮譽的星光合格印記，請繼續保持規律運動與酒館補血便當唷！」`
            }
          />
        </div>

        {/* 5 Criteria RPG Attribute Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 pt-5">
          {radarData.map((pt, idx) => {
            const isDanger = pt.status === 'danger';
            const Icon = criteriaIcons[idx] ?? ShieldCheck;
            return (
              <div
                key={pt.shortAxis}
                className={`p-3.5 rounded-lg border-2 text-center transition-all ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isDanger
                    ? 'bg-[#2C1120] border-[#FF5C77] text-[#FF9FB0]'
                    : 'bg-[#0E142C] border-[#314174] text-[#FFF7DF]'
                }`}
              >
                <div className="flex sm:flex-col items-center justify-center gap-1.5 sm:gap-1 mb-1">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isDanger ? 'text-[#FF5C77]' : 'text-[#38D98A]'
                    }`}
                  />
                  <span className="text-xs sm:text-sm text-[#CBD3EC] font-bold">
                    {pt.shortAxis}
                  </span>
                </div>
                <div className="font-clinical text-lg font-bold text-[#FFF7DF]">
                  {pt.actualValue}{' '}
                  <span className="text-xs font-semibold text-[#93A0C8]">{pt.unit}</span>
                </div>
                <div
                  className={`text-xs font-bold mt-1 inline-flex items-center justify-center gap-1 ${
                    isDanger ? 'text-[#FF8FA3]' : 'text-[#6CF0AD]'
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

      {/* Two Column Layout: RPG Pentagon Stat Radar & Risk Multipliers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        {/* Radar Star Chart */}
        <div className="techo-paper rounded-xl p-5 sm:p-6 flex flex-col items-center justify-between">
          <div className="w-full mb-2">
            <h2 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#57D6FF] shrink-0" />
              <span>勇者五角能力星圖</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#93A0C8] mt-0.5">
              虛線為國健署警戒門檻（50%），線內為安全區；菱形代表超標紅字
            </p>
          </div>

          <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center my-1 rounded-lg bg-[#080C1C] border border-[#2A3764] p-2">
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
                    stroke={level === 50 ? '#FF5C77' : '#2C3B6B'}
                    strokeWidth={level === 50 ? '1.8' : '1'}
                    strokeDasharray={level === 50 ? '5 4' : undefined}
                    opacity={level === 50 ? 0.9 : 0.8}
                  />
                );
              })}

              <polygon
                points={userPoints}
                fill={result.isDiagnosed ? '#FF5C77' : '#38D98A'}
                fillOpacity="0.24"
                stroke={result.isDiagnosed ? '#FF5C77' : '#38D98A'}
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
                        fill="#FF5C77"
                        stroke="#080C1C"
                        strokeWidth="2"
                      />
                    ) : (
                      <circle
                        cx={x}
                        cy={y}
                        r="5"
                        fill="#38D98A"
                        stroke="#080C1C"
                        strokeWidth="2"
                      />
                    )}
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y - 6}
                      textAnchor="middle"
                      fontSize="13.5"
                      className="font-bold fill-[#FFF7DF]"
                    >
                      {pt.shortAxis}
                    </text>
                    <text
                      x={labelCoord.x}
                      y={labelCoord.y + 11}
                      textAnchor="middle"
                      fontSize="12.5"
                      className={`font-clinical font-bold ${
                        isDanger ? 'fill-[#FF8FA3]' : 'fill-[#6CF0AD]'
                      }`}
                    >
                      {pt.actualValue}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="w-full flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#CBD3EC] pt-2.5 border-t border-[#26325C]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38D98A] inline-block" />
              <span>達標指標</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-[#FF5C77] inline-block" />
              <span>超標紅字</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-[#FF5C77] inline-block" />
              <span>國健署警戒線</span>
            </span>
          </div>
        </div>

        {/* 2022-2026 Taiwan MOHW Risk Multipliers */}
        <div className="techo-paper rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF] mb-1.5 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#FF5C77] shrink-0" />
              <span>衛福部國健署：共病風險倍數</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#93A0C8] mb-4 leading-relaxed">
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
                <div key={risk.title} className="p-3.5 rounded-lg well-inset">
                  <div className="text-xs sm:text-sm text-[#CBD3EC] font-bold">{risk.title}</div>
                  <div
                    className={`text-2xl sm:text-3xl font-clinical font-bold my-1 ${
                      result.isDiagnosed ? 'text-[#FF5C77]' : 'text-[#FFF7DF]'
                    }`}
                  >
                    {risk.val} 倍
                  </div>
                  <div className="text-xs text-[#93A0C8]">{risk.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#26325C] text-xs sm:text-sm text-[#6CF0AD] font-bold leading-relaxed flex items-start gap-2">
            <Sprout className="w-4 h-4 shrink-0 mt-0.5 text-[#38D98A]" />
            <span>衛福部鼓勵：只要體重減輕 5% 搭配低鹽少油，超過 50% 可完全脫離紅字！</span>
          </div>
        </div>
      </div>

      {/* Tavern Recovery Bento Meal Swap Rx */}
      <div className="journal-sheet rounded-xl p-5 sm:p-8 space-y-5">
        <div className="pb-3.5 border-b-2 border-[#26325C] flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-editorial text-base sm:text-xl font-bold text-[#FFF7DF] flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-[#F7C352] shrink-0" />
                <span>冒險酒館補血便當：一日三餐替換方</span>
              </h2>
              <span className="text-xs font-bold text-[#6CF0AD] bg-[#103527] px-2.5 py-0.5 rounded-sm border border-[#38D98A]">
                得舒飲食 DASH 原則
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD3EC] mt-1.5">
              美味吃飽不挨餓！把外食高鈉地雷換成補血元氣料理，不喜歡這組也可以隨時點下方按鈕換方案
            </p>
          </div>
          <button
            type="button"
            onClick={handleSwapAllMeals}
            className="min-h-[42px] px-4 py-2 rounded-md rpg-btn-gold text-xs sm:text-sm font-bold transition-all active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>三餐全部換一組</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeMealSwaps.map((item, idx) => (
            <div
              key={`${idx}_${item.swapId}`}
              className="p-4 rounded-lg well-inset flex flex-col justify-between"
            >
              <div>
                <div className="text-sm sm:text-base font-editorial font-bold text-[#FFE599] mb-3 flex items-center justify-between gap-1.5">
                  <span>{item.meal}</span>
                  <span className="text-[11px] font-pixel font-bold text-[#93A0C8] bg-[#151D3B] px-2 py-0.5 rounded-sm border border-[#314174]">
                    0{idx + 1}
                  </span>
                </div>
                <div className="space-y-2.5 text-sm leading-relaxed">
                  <div className="bg-[#2C1120] p-3 rounded-md text-[#FFD2DA] border border-[#FF5C77]/65">
                    <span className="font-bold flex items-center gap-1 text-xs text-[#FF8FA3] mb-1">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>少吃地雷</span>
                    </span>
                    {item.avoid}
                  </div>
                  <div className="bg-[#0F2F22] p-3 rounded-md text-[#D6FDE8] border border-[#38D98A]/65">
                    <span className="font-bold flex items-center gap-1 text-xs text-[#6CF0AD] mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>補血替換</span>
                    </span>
                    {item.replaceWith}
                  </div>
                </div>
              </div>
              <div className="mt-3.5 pt-3 border-t border-[#26325C] space-y-3">
                <div className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed flex items-start gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[#F7C352] shrink-0 mt-1" />
                  <span>{item.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSwapSingleMeal(idx)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-md bg-[#162044] hover:bg-[#1E2C59] border-2 border-[#38D98A]/75 text-xs sm:text-sm font-bold text-[#6CF0AD] transition-all active:translate-y-0.5 flex items-center justify-center gap-1.5 shadow-[2px_2px_0_#05070F]"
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
      <div className="techo-paper rounded-xl p-5 sm:p-8 space-y-5">
        <div className="pb-3.5 border-b-2 border-[#26325C]">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-editorial text-base sm:text-xl font-bold text-[#FFF7DF] flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-[#FF5C77] shrink-0" />
              <span>居家血壓「722 原則」打卡陣</span>
            </h2>
            <span className="text-xs font-bold text-[#FFE599] bg-[#3B2D13] px-2.5 py-0.5 rounded-sm border border-[#F7C352]">
              2022 台灣高血壓指引
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#CBD3EC] mt-1.5">
            消除醫院白袍緊張！連續 7 天在家早晚量測，記錄最真實的血管彈性
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-lg well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-pixel text-[#38D98A] shrink-0">7</div>
            <div>
              <div className="text-sm font-bold text-[#FFF7DF]">連續量測 7 天</div>
              <div className="text-xs sm:text-sm text-[#93A0C8] mt-0.5">
                取得完整一週真實基準線
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-pixel text-[#F7C352] shrink-0">2</div>
            <div>
              <div className="text-sm font-bold text-[#FFF7DF]">每天早晚 2 回</div>
              <div className="text-xs sm:text-sm text-[#93A0C8] mt-0.5">
                早晨起床排尿後、夜間睡前
              </div>
            </div>
          </div>
          <div className="p-4 rounded-lg well-inset flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
            <div className="text-3xl font-bold font-pixel text-[#FF5C77] shrink-0">2</div>
            <div>
              <div className="text-sm font-bold text-[#FFF7DF]">每回量測 2 遍</div>
              <div className="text-xs sm:text-sm text-[#93A0C8] mt-0.5">
                間隔 1 分鐘量兩次取平均
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Mobile-Friendly Stamp Grid */}
        <div className="p-4 rounded-lg well-inset">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-sm font-bold text-[#FFF7DF]">
              點擊日期蓋上通關章（已完成{' '}
              <span className="font-clinical text-[#38D98A]">{completedCount}</span> / 7 天）
            </span>
            <span className="text-xs text-[#93A0C8]">可匯出 MD 檔保存或帶至門診</span>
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
                  className={`min-h-[68px] p-2 rounded-md border-2 transition-all active:scale-95 flex flex-col items-center justify-center ${
                    stamped
                      ? 'bg-[#103527] border-[#38D98A] text-[#6CF0AD] shadow-[2px_2px_0_#05070F]'
                      : 'bg-[#151D3B] border-[#314174] text-[#CBD3EC] hover:border-[#F7C352]'
                  }`}
                >
                  <span className="font-bold text-sm">{day}</span>
                  <span className="text-base mt-1 leading-none">
                    {stamped ? '⚔️' : '○'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Footer Card */}
      <div className="p-5 sm:p-6 rounded-xl techo-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm sm:text-base font-bold text-[#FFF7DF] flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-[#38D98A] shrink-0" />
            <span>
              建議門診諮詢：{prescription.consultationGuide.recommendedDepartments.join('、')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed">
            看診請攜帶健檢報告書，並可向基層醫師詢問加入衛福部「代謝症候群防治計畫」生活管理！
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRetakeQuiz}
            className="min-h-[48px] px-4 text-sm font-bold text-[#CBD3EC] bg-[#162044] rounded-md border-2 border-[#3B4E85] hover:bg-[#1E2C59] active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>修改測驗數值</span>
          </button>

          <button
            type="button"
            onClick={onPrintReport}
            className="min-h-[48px] px-5 text-sm font-bold text-white rpg-btn-emerald rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>匯出 MD 冒險處方</span>
          </button>
        </div>
      </div>
    </div>
  );
};
