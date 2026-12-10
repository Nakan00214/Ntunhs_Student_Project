import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import {
  DailyLogEntry,
  LogbookStats,
  MeasurementSlot,
} from '../types/logbook';
import {
  BADGE_DEFINITIONS,
  QUICK_LIFE_TAGS,
  SLOT_LABELS,
  evaluateBPStatus,
  evaluateGlucoseStatus,
  formatLocalDate,
  formatLocalTime,
} from '../utils/logbookUtils';
import {
  Plus,
  Minus,
  Trash2,
  TrendingUp,
  Award,
  PenLine,
  Download,
  Upload,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Check,
  BookOpen,
  Pencil,
  Droplet,
  HeartPulse,
  Flame,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
  Sunrise,
  Utensils,
  UtensilsCrossed,
  Moon,
  Clock,
  FileDown,
  MessageCircleHeart,
} from 'lucide-react';
import { EditLogModal } from './EditLogModal';

export type LogbookSubTab = 'record' | 'history' | 'rewards';

interface DailyLogbookViewProps {
  logs: DailyLogEntry[];
  stats: LogbookStats;
  subTab?: LogbookSubTab;
  onChangeSubTab?: (tab: LogbookSubTab) => void;
  onAddLog: (input: {
    slot: MeasurementSlot;
    glucose?: number;
    systolicBP?: number;
    diastolicBP?: number;
    pulse?: number;
    tags: string[];
    note?: string;
  }) => void;
  onUpdateLog: (updated: DailyLogEntry) => void;
  onDeleteLog: (id: string) => void;
  onLoadSampleSixDays: () => void;
  onImportLogs: (entries: DailyLogEntry[]) => void;
  onPrintLogbook: () => void;
  onOpenEncouragementCard: (entry: DailyLogEntry) => void;
}

const SLOT_ICONS: Record<MeasurementSlot, React.ComponentType<{ className?: string }>> = {
  fasting: Sunrise,
  before_meal: Utensils,
  after_meal: UtensilsCrossed,
  bedtime: Moon,
  other: Clock,
};

export const DailyLogbookView: React.FC<DailyLogbookViewProps> = ({
  logs,
  stats,
  subTab: controlledSubTab,
  onChangeSubTab,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
  onLoadSampleSixDays,
  onImportLogs,
  onPrintLogbook,
  onOpenEncouragementCard,
}) => {
  const [internalSubTab, setInternalSubTab] = useState<LogbookSubTab>('record');
  const subTab = controlledSubTab ?? internalSubTab;
  const setSubTab = (tab: LogbookSubTab) => {
    setInternalSubTab(tab);
    onChangeSubTab?.(tab);
  };

  // Record form state
  const [slot, setSlot] = useState<MeasurementSlot>('fasting');
  const [recordGlucose, setRecordGlucose] = useState(true);
  const [recordBP, setRecordBP] = useState(true);
  const [glucoseVal, setGlucoseVal] = useState<number>(102);
  const [sbpVal, setSbpVal] = useState<number>(122);
  const [dbpVal, setDbpVal] = useState<number>(78);
  const [pulseVal, setPulseVal] = useState<number>(72);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Edit past record modal state
  const [editingEntry, setEditingEntry] = useState<DailyLogEntry | null>(null);
  const [editNotice, setEditNotice] = useState<string | null>(null);

  // History filter, chart toggle & Calendar month navigation
  const [trendRange, setTrendRange] = useState<7 | 30>(7);
  const [chartMode, setChartMode] = useState<'glucose' | 'bp'>('glucose');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordGlucose && !recordBP) {
      setFormError('請至少勾選一項「記錄血糖」或「記錄血壓」');
      return;
    }
    if (recordGlucose && (glucoseVal < 30 || glucoseVal > 600)) {
      setFormError('血糖數值請介於 30～600 mg/dL 之間');
      return;
    }
    if (recordBP && (sbpVal < 60 || sbpVal > 250 || dbpVal < 30 || dbpVal > 160)) {
      setFormError('血壓數值超出合理範圍，請確認後再儲存');
      return;
    }

    setFormError(null);
    onAddLog({
      slot,
      glucose: recordGlucose ? Math.round(glucoseVal) : undefined,
      systolicBP: recordBP ? Math.round(sbpVal) : undefined,
      diastolicBP: recordBP ? Math.round(dbpVal) : undefined,
      pulse: recordBP ? Math.round(pulseVal) : undefined,
      tags: selectedTags,
      note: note.trim() || undefined,
    });
    setNote('');
    setSelectedTags([]);
  };

  const nextMilestone = useMemo(() => {
    const targets = [3, 7, 14, 30, 60, 100];
    return targets.find((t) => t > stats.currentStreak) || stats.currentStreak + 30;
  }, [stats.currentStreak]);

  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => b.timestamp - a.timestamp),
    [logs]
  );

  const latestGlucoseLog = useMemo(
    () => sortedLogs.find((l) => l.glucose !== undefined),
    [sortedLogs]
  );
  const latestBPLog = useMemo(
    () => sortedLogs.find((l) => l.systolicBP !== undefined && l.diastolicBP !== undefined),
    [sortedLogs]
  );

  const trendLogs = useMemo(() => {
    const cutoff = Date.now() - trendRange * 24 * 60 * 60 * 1000;
    return [...logs]
      .filter((l) => l.timestamp >= cutoff)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [logs, trendRange]);

  const trendSummary = useMemo(() => {
    const gLogs = trendLogs.filter((l) => l.glucose !== undefined);
    const bLogs = trendLogs.filter(
      (l) => l.systolicBP !== undefined && l.diastolicBP !== undefined
    );
    const avgG =
      gLogs.length > 0
        ? Math.round(gLogs.reduce((a, b) => a + (b.glucose || 0), 0) / gLogs.length)
        : null;
    const avgSbp =
      bLogs.length > 0
        ? Math.round(bLogs.reduce((a, b) => a + (b.systolicBP || 0), 0) / bLogs.length)
        : null;
    const avgDbp =
      bLogs.length > 0
        ? Math.round(bLogs.reduce((a, b) => a + (b.diastolicBP || 0), 0) / bLogs.length)
        : null;
    return { avgG, avgSbp, avgDbp, gLogs, bLogs };
  }, [trendLogs]);

  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const logCountByDate = new Map<string, number>();
    for (const l of logs) {
      logCountByDate.set(l.dateStr, (logCountByDate.get(l.dateStr) || 0) + 1);
    }

    const cells: { day: number | null; dateStr?: string; count?: number; isToday?: boolean }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null });
    }
    const todayStr = formatLocalDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({
        day: d,
        dateStr: ds,
        count: logCountByDate.get(ds) || 0,
        isToday: ds === todayStr,
      });
    }
    return cells;
  }, [calendarMonth, logs]);

  const handleExportJson = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), logs }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthvibe-logbook-${formatLocalDate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const arr = Array.isArray(parsed) ? parsed : parsed.logs;
        if (!Array.isArray(arr)) {
          setImportNotice('檔案格式不符，請選擇先前匯出的手帳備份檔。');
          return;
        }
        const valid: DailyLogEntry[] = arr.filter(
          (x) => x && typeof x.id === 'string' && typeof x.dateStr === 'string'
        );
        onImportLogs(valid);
        setImportNotice(`已成功匯入 ${valid.length} 筆紀錄。`);
      } catch {
        setImportNotice('讀取備份檔失敗，請確認檔案未損毀。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const triggerLoadSample = () => {
    onLoadSampleSixDays();
    setImportNotice('已載入過去 6 天連續範例紀錄，可前往「紀錄本」檢視波動曲線，或再打卡解鎖 7 天徽章。');
    window.setTimeout(() => setImportNotice(null), 5000);
  };

  const liveGlucoseEval = evaluateGlucoseStatus(glucoseVal, slot);
  const liveBPEval = evaluateBPStatus(sbpVal, dbpVal);

  const renderStatusPill = (level: 'normal' | 'warning' | 'danger', label: string) => {
    const Icon = level === 'normal' ? CheckCircle2 : AlertTriangle;
    const style =
      level === 'danger'
        ? 'bg-[#FDF0F2] text-[#A82E46] border-[#F0B1BE]'
        : level === 'warning'
        ? 'bg-[#FFF4DF] text-[#9E520B] border-[#F2CB87]'
        : 'bg-[#E7F0DC] text-[#3B5E22] border-[#BED4A4]';
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border whitespace-nowrap shrink-0 ${style}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-5">
      {/* Signature Focal Element: Kyoto Journal Cover & Hanko Streak Seal */}
      <section className="journal-sheet rounded-3xl p-4 sm:p-6 pl-5 sm:pl-7 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Carved Japanese Hanko Seal */}
            <motion.div
              key={stats.currentStreak}
              initial={{ scale: 0.9, rotate: -6 }}
              animate={{ scale: 1, rotate: -2 }}
              className="hanko-seal w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#FFFDF9] flex flex-col items-center justify-center shrink-0"
            >
              <Flame className="w-4 h-4 text-[#C23B55]" />
              <span className="font-clinical text-base sm:text-lg font-bold text-[#A82E46] leading-none mt-0.5">
                {stats.currentStreak}天
              </span>
            </motion.div>

            <div className="min-w-0">
              <h1 className="font-editorial text-lg sm:text-xl font-black text-[#2B221B] leading-snug">
                {stats.currentStreak === 0
                  ? '開始今天的健康手記'
                  : `已連續打卡第 ${stats.currentStreak} 天`}
              </h1>
              <p className="text-xs sm:text-sm text-[#6E5E4F] mt-0.5">
                今日 <strong className="font-clinical text-[#3B5E22]">{stats.todayCount}</strong> 筆 · 已收集{' '}
                <strong className="font-clinical text-[#9E520B]">{stats.unlockedBadgeIds.length}</strong> /{' '}
                {BADGE_DEFINITIONS.length} 枚徽章
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerLoadSample}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF4DF] hover:bg-[#FCE8C2] border border-[#EBC074] text-xs sm:text-sm font-bold text-[#8F4A08] transition-all active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>載入 6 天範例</span>
          </button>
        </div>

        {/* Latest Readings Strip (when data exists) */}
        {(latestGlucoseLog || latestBPLog) && (
          <div className="mt-4 pt-3.5 border-t border-[#EFE7D7] grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-[#F7F2E7] px-3.5 py-2.5 border border-[#EAE0CC]">
              <div className="text-[11px] font-bold text-[#786757] flex items-center gap-1">
                <Droplet className="w-3.5 h-3.5 text-[#C46B14]" />
                <span>最近血糖</span>
              </div>
              <div className="font-clinical text-xl sm:text-2xl font-bold text-[#2B221B] mt-0.5">
                {latestGlucoseLog?.glucose !== undefined ? (
                  <>
                    {latestGlucoseLog.glucose}{' '}
                    <span className="text-xs font-normal text-[#786757]">mg/dL</span>
                  </>
                ) : (
                  '—'
                )}
              </div>
            </div>
            <div className="rounded-2xl bg-[#F7F2E7] px-3.5 py-2.5 border border-[#EAE0CC]">
              <div className="text-[11px] font-bold text-[#786757] flex items-center gap-1">
                <HeartPulse className="w-3.5 h-3.5 text-[#C23B55]" />
                <span>最近血壓</span>
              </div>
              <div className="font-clinical text-xl sm:text-2xl font-bold text-[#2B221B] mt-0.5">
                {latestBPLog ? (
                  <>
                    {latestBPLog.systolicBP}/{latestBPLog.diastolicBP}{' '}
                    <span className="text-xs font-normal text-[#786757]">mmHg</span>
                  </>
                ) : (
                  '—'
                )}
              </div>
            </div>
          </div>
        )}

        {importNotice && (
          <div className="mt-3.5 text-xs sm:text-sm font-bold text-[#3B5E22] bg-[#E7F0DC] border border-[#BED4A4] px-3.5 py-2.5 rounded-xl">
            {importNotice}
          </div>
        )}

        {/* Next Milestone Progress */}
        <div className="mt-4 pt-3 border-t border-[#EFE7D7]">
          <div className="flex items-center justify-between text-xs font-bold text-[#6E5E4F] mb-1.5">
            <span>下個連續里程碑（{nextMilestone} 天）</span>
            <span className="font-clinical text-[#3B5E22]">
              {Math.min(stats.currentStreak, nextMilestone)} / {nextMilestone} 天
            </span>
          </div>
          <div className="w-full h-2 bg-[#EBE2D0] rounded-full overflow-hidden">
            <motion.div
              initial={false}
              animate={{
                width: `${Math.min(100, (stats.currentStreak / nextMilestone) * 100)}%`,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full bg-gradient-to-r from-[#67963F] to-[#4E7A2E] rounded-full"
            />
          </div>
        </div>
      </section>

      {/* Sub-Navigation Segmented Bar */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#EFE8DA] p-1 rounded-2xl border border-[#E2D6BF]">
        <button
          type="button"
          onClick={() => setSubTab('record')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'record'
              ? 'bg-[#FFFDF9] text-[#2B221B] shadow-xs border border-[#E2D6BF]'
              : 'text-[#6E5E4F] hover:text-[#2B221B]'
          }`}
        >
          <PenLine className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4E7A2E] shrink-0" />
          <span>今日打卡</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'history'
              ? 'bg-[#FFFDF9] text-[#2B221B] shadow-xs border border-[#E2D6BF]'
              : 'text-[#6E5E4F] hover:text-[#2B221B]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4E7A2E] shrink-0" />
          <span>紀錄本{logs.length > 0 ? ` (${logs.length})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('rewards')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'rewards'
              ? 'bg-[#FFFDF9] text-[#2B221B] shadow-xs border border-[#E2D6BF]'
              : 'text-[#6E5E4F] hover:text-[#2B221B]'
          }`}
        >
          <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C46B14] shrink-0" />
          <span>集章徽章</span>
        </button>
      </div>

      {/* ================= SUB-TAB 1: QUICK DAILY LOG FORM ================= */}
      {subTab === 'record' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmit}
            className="techo-paper rounded-3xl p-4 sm:p-7 border border-[#E7DEC9] space-y-5 sm:space-y-6"
          >
            {/* Step 1: Measurement Slot */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <label className="font-editorial text-sm sm:text-base font-bold text-[#2B221B]">
                  1. 這次是什麼時候量的？
                </label>
                <span className="text-xs font-clinical text-[#786757]">
                  {formatLocalDate()} {formatLocalTime()}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(Object.keys(SLOT_LABELS) as MeasurementSlot[]).map((key, idx) => {
                  const info = SLOT_LABELS[key];
                  const active = slot === key;
                  const SlotIcon = SLOT_ICONS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSlot(key)}
                      className={`min-h-[46px] px-2.5 sm:px-3 py-2 rounded-xl border text-sm font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-[#4E7A2E] text-white border-[#3F6523] shadow-[0_2px_8px_-2px_rgba(78,122,46,0.45)]'
                          : 'bg-[#F6F0E4] text-[#4E4033] border-[#E5DAC5] hover:bg-[#EFE7D7]'
                      }`}
                    >
                      <SlotIcon className="w-4 h-4 shrink-0" />
                      <span>{info.short}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs sm:text-sm text-[#786757] mt-2">
                {SLOT_LABELS[slot].hint}
              </p>
            </div>

            {/* Step 2: Glucose Input Well */}
            <div className="well-inset p-3.5 sm:p-5 rounded-2xl space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordGlucose}
                    onChange={(e) => setRecordGlucose(e.target.checked)}
                    className="w-5 h-5 accent-[#4E7A2E] rounded shrink-0"
                  />
                  <span className="w-7 h-7 rounded-lg bg-[#FFF4DF] border border-[#F2CB87] text-[#C46B14] flex items-center justify-center shrink-0">
                    <Droplet className="w-4 h-4" />
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#2B221B] leading-snug">
                    記錄血糖{' '}
                    <span className="text-xs font-clinical font-normal text-[#786757] whitespace-nowrap">
                      mg/dL
                    </span>
                  </span>
                </label>
                {recordGlucose && renderStatusPill(liveGlucoseEval.level, liveGlucoseEval.label)}
              </div>

              {recordGlucose && (
                <>
                  <div className="grid grid-cols-[40px_40px_minmax(0,1fr)_40px_40px] sm:flex sm:items-center sm:justify-between items-center gap-1.5 sm:gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 5))}
                      className="h-11 sm:min-w-[46px] sm:px-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FAF5EB] border border-[#DDD1B8] text-xs sm:text-sm font-clinical font-bold text-[#4E4033] active:scale-95 transition-transform flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      aria-label="減少血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                      className="h-11 sm:min-w-[46px] rounded-xl bg-[#FFFDF9] hover:bg-[#FAF5EB] border border-[#DDD1B8] text-[#4E4033] active:scale-95 transition-transform flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      <Minus className="w-4 h-4" />
                    </button>

                    <input
                      type="number"
                      inputMode="numeric"
                      aria-label="血糖數值"
                      min={30}
                      max={600}
                      value={glucoseVal}
                      onChange={(e) => setGlucoseVal(Number(e.target.value) || 0)}
                      className="w-full min-w-0 sm:w-32 h-12 px-1 text-center font-clinical text-2xl sm:text-3xl font-bold text-[#2B221B] bg-[#FFFDF9] border-2 border-[#D7C9AE] rounded-2xl focus:outline-none focus:border-[#4E7A2E] transition-colors"
                    />

                    <button
                      type="button"
                      aria-label="增加血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                      className="h-11 sm:min-w-[46px] rounded-xl bg-[#FFFDF9] hover:bg-[#FAF5EB] border border-[#DDD1B8] text-[#4E4033] active:scale-95 transition-transform flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                      className="h-11 sm:min-w-[46px] sm:px-2.5 rounded-xl bg-[#FFFDF9] hover:bg-[#FAF5EB] border border-[#DDD1B8] text-xs sm:text-sm font-clinical font-bold text-[#4E4033] active:scale-95 transition-transform flex items-center justify-center shrink-0 shadow-2xs"
                    >
                      +5
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5B4C3E] leading-relaxed">
                    {liveGlucoseEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 3: Blood Pressure & Pulse Input Well */}
            <div className="well-inset p-3.5 sm:p-5 rounded-2xl space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordBP}
                    onChange={(e) => setRecordBP(e.target.checked)}
                    className="w-5 h-5 accent-[#4E7A2E] rounded shrink-0"
                  />
                  <span className="w-7 h-7 rounded-lg bg-[#FDF0F2] border border-[#F0B1BE] text-[#C23B55] flex items-center justify-center shrink-0">
                    <HeartPulse className="w-4 h-4" />
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#2B221B] leading-snug">
                    記錄血壓與脈搏{' '}
                    <span className="text-xs font-clinical font-normal text-[#786757] whitespace-nowrap">
                      mmHg
                    </span>
                  </span>
                </label>
                {recordBP && renderStatusPill(liveBPEval.level, liveBPEval.label)}
              </div>

              {recordBP && (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    <div className="bg-[#FFFDF9] p-2 sm:p-2.5 rounded-xl border border-[#E2D6BF] text-center min-w-0">
                      <label htmlFor="log-sbp" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#2B221B] block whitespace-nowrap">
                          收縮壓
                        </span>
                        <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                          高壓
                        </span>
                      </label>
                      <input
                        id="log-sbp"
                        type="number"
                        inputMode="numeric"
                        min={60}
                        max={250}
                        value={sbpVal}
                        onChange={(e) => setSbpVal(Number(e.target.value) || 0)}
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#2B221B] bg-[#F6F0E4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                      />
                    </div>

                    <div className="bg-[#FFFDF9] p-2 sm:p-2.5 rounded-xl border border-[#E2D6BF] text-center min-w-0">
                      <label htmlFor="log-dbp" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#2B221B] block whitespace-nowrap">
                          舒張壓
                        </span>
                        <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                          低壓
                        </span>
                      </label>
                      <input
                        id="log-dbp"
                        type="number"
                        inputMode="numeric"
                        min={30}
                        max={160}
                        value={dbpVal}
                        onChange={(e) => setDbpVal(Number(e.target.value) || 0)}
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#2B221B] bg-[#F6F0E4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                      />
                    </div>

                    <div className="bg-[#FFFDF9] p-2 sm:p-2.5 rounded-xl border border-[#E2D6BF] text-center min-w-0">
                      <label htmlFor="log-pulse" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#2B221B] block whitespace-nowrap">
                          脈搏
                        </span>
                        <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                          次/分
                        </span>
                      </label>
                      <input
                        id="log-pulse"
                        type="number"
                        inputMode="numeric"
                        min={35}
                        max={200}
                        value={pulseVal}
                        onChange={(e) => setPulseVal(Number(e.target.value) || 0)}
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#2B221B] bg-[#F6F0E4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                      />
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5B4C3E] leading-relaxed">
                    {liveBPEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 4: Quick Life Tags & Optional Note */}
            <div className="space-y-2.5">
              <label className="font-editorial text-sm sm:text-base font-bold text-[#2B221B] block">
                2. 生活小標籤與備註（選填）
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_LIFE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
                        active
                          ? 'bg-[#E7F0DC] border-[#4E7A2E] text-[#2F4D1A]'
                          : 'bg-[#F6F0E4] border-[#E5DAC5] text-[#5B4C3E] hover:bg-[#EFE7D7]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                maxLength={100}
                placeholder="例如：早餐喝無糖豆漿、晚餐散步 15 分鐘…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 text-sm sm:text-base bg-[#F6F0E4] border border-[#E2D6BF] rounded-xl text-[#2B221B] placeholder:text-[#9A8A79] focus:outline-none focus:border-[#4E7A2E] focus:bg-[#FFFDF9] transition-colors"
              />
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-[#FDF0F2] border border-[#F0B1BE] text-sm font-bold text-[#A82E46] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Primary Save & Stamp CTA */}
            <button
              type="submit"
              className="w-full min-h-[54px] px-6 py-3.5 text-base font-bold text-white bg-gradient-to-b from-[#588835] to-[#446D26] hover:from-[#4F7B2E] hover:to-[#3A5E20] active:scale-[0.99] rounded-2xl shadow-[0_6px_18px_-6px_rgba(78,122,46,0.55)] transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>蓋上今日印章・儲存紀錄</span>
            </button>
          </form>

          {/* Live Paper-Style Saved Records Booklet */}
          <section className="techo-paper rounded-3xl p-4 sm:p-6 border border-[#E7DEC9] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-[#4E7A2E]" />
                <h2 className="font-editorial text-base font-bold text-[#2B221B]">
                  我的血糖血壓紀錄本
                </h2>
                {sortedLogs.length > 0 && (
                  <span className="text-xs font-clinical font-bold text-[#3B5E22] bg-[#E7F0DC] px-2 py-0.5 rounded-full">
                    {sortedLogs.length} 筆
                  </span>
                )}
              </div>
              {sortedLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSubTab('history')}
                  className="text-xs sm:text-sm font-bold text-[#4E7A2E] hover:text-[#3A5E20] flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>看趨勢與全部</span>
                </button>
              )}
            </div>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#3B5E22] bg-[#E7F0DC] px-3 py-2 rounded-xl">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#F6F0E4] border border-dashed border-[#D7C9AE] text-center space-y-3">
                <p className="text-xs sm:text-sm text-[#6E5E4F]">
                  填好上方數值並按下「蓋上今日印章」，紀錄就會立刻寫進這本手帳裡。
                </p>
                <button
                  type="button"
                  onClick={triggerLoadSample}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#FFF4DF] hover:bg-[#FCE8C2] border border-[#EBC074] text-xs font-bold text-[#8F4A08] inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>先載入 6 天範例看看效果</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sortedLogs.slice(0, 5).map((item) => {
                  const gEval =
                    item.glucose !== undefined
                      ? evaluateGlucoseStatus(item.glucose, item.slot)
                      : null;
                  const bEval =
                    item.systolicBP !== undefined && item.diastolicBP !== undefined
                      ? evaluateBPStatus(item.systolicBP, item.diastolicBP)
                      : null;
                  const SlotIcon = SLOT_ICONS[item.slot];

                  return (
                    <article
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-[#F7F2E7] border border-[#EAE0CC] space-y-2.5 transition-colors hover:border-[#D7C9AE]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#6E5E4F] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#2B221B]">
                            {item.dateStr} {item.timeStr}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF9] border border-[#E5DAC5] text-[#4E4033] text-xs">
                            <SlotIcon className="w-3 h-3 text-[#4E7A2E]" />
                            {SLOT_LABELS[item.slot].short}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(item)}
                            className="min-w-[34px] min-h-[34px] rounded-lg text-[#6E5E4F] hover:text-[#4E7A2E] hover:bg-[#FFFDF9] flex items-center justify-center transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(item.id)}
                            className="min-w-[34px] min-h-[34px] rounded-lg text-[#9A8A79] hover:text-[#C23B55] hover:bg-[#FFFDF9] flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {item.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-[#FFFDF9] px-3 py-1.5 rounded-xl border border-[#E5DAC5]">
                            <Droplet className="w-3.5 h-3.5 text-[#C46B14]" />
                            <span className="text-xs font-bold text-[#6E5E4F]">血糖</span>
                            <span className="font-clinical text-base font-bold text-[#2B221B]">
                              {item.glucose}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                                gEval.level === 'danger'
                                  ? 'bg-[#FDF0F2] text-[#A82E46]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#FFF4DF] text-[#9E520B]'
                                  : 'bg-[#E7F0DC] text-[#3B5E22]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}

                        {item.systolicBP !== undefined &&
                          item.diastolicBP !== undefined &&
                          bEval && (
                            <div className="flex items-center gap-1.5 bg-[#FFFDF9] px-3 py-1.5 rounded-xl border border-[#E5DAC5]">
                              <HeartPulse className="w-3.5 h-3.5 text-[#C23B55]" />
                              <span className="text-xs font-bold text-[#6E5E4F]">血壓</span>
                              <span className="font-clinical text-base font-bold text-[#2B221B]">
                                {item.systolicBP}/{item.diastolicBP}
                              </span>
                              {item.pulse !== undefined && (
                                <span className="text-xs font-clinical text-[#786757]">
                                  {item.pulse} bpm
                                </span>
                              )}
                            </div>
                          )}
                      </div>

                      {(item.tags.length > 0 || item.note) && (
                        <div className="text-xs text-[#5B4C3E]">
                          {[...item.tags, item.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(item)}
                        className="w-full text-left pt-2 border-t border-[#EAE0CC] text-xs text-[#3B5E22] font-medium flex items-center justify-between gap-2 hover:text-[#2B4618]"
                      >
                        <span className="truncate flex items-center gap-1.5">
                          <MessageCircleHeart className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {item.aiEncouragement || item.encouragementText}
                          </span>
                        </span>
                        <span className="shrink-0 font-bold underline">重溫鼓勵</span>
                      </button>
                    </article>
                  );
                })}

                {sortedLogs.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setSubTab('history')}
                    className="w-full min-h-[42px] rounded-xl bg-[#F6F0E4] hover:bg-[#EFE7D7] border border-[#E2D6BF] text-xs sm:text-sm font-bold text-[#3B5E22]"
                  >
                    查看全部 {sortedLogs.length} 筆紀錄與趨勢圖
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= SUB-TAB 2: TRENDS & BOOKLET HISTORY ================= */}
      {subTab === 'history' && (
        <div className="space-y-5">
          <section className="techo-paper rounded-3xl p-4 sm:p-6 border border-[#E7DEC9] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#4E7A2E]" />
                <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B]">
                  血糖與血壓趨勢分析
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-[#EFE8DA] p-1 rounded-xl border border-[#E2D6BF]">
                <button
                  type="button"
                  onClick={() => setTrendRange(7)}
                  className={`min-h-[36px] px-3 text-xs sm:text-sm font-bold rounded-lg transition-colors ${
                    trendRange === 7 ? 'bg-[#4E7A2E] text-white' : 'text-[#5B4C3E]'
                  }`}
                >
                  近 7 天
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange(30)}
                  className={`min-h-[36px] px-3 text-xs sm:text-sm font-bold rounded-lg transition-colors ${
                    trendRange === 30 ? 'bg-[#4E7A2E] text-white' : 'text-[#5B4C3E]'
                  }`}
                >
                  近 30 天
                </button>
              </div>
            </div>

            {/* Averages Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#F7F2E7] border border-[#EAE0CC]">
                <div className="text-xs font-bold text-[#6E5E4F] flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5 text-[#C46B14]" />
                  <span>近 {trendRange} 天平均血糖</span>
                </div>
                <div className="font-clinical text-2xl sm:text-3xl font-bold text-[#2B221B] mt-1">
                  {trendSummary.avgG !== null ? (
                    <>
                      {trendSummary.avgG}{' '}
                      <span className="text-xs font-normal text-[#786757]">mg/dL</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F7F2E7] border border-[#EAE0CC]">
                <div className="text-xs font-bold text-[#6E5E4F] flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-[#C23B55]" />
                  <span>近 {trendRange} 天平均血壓</span>
                </div>
                <div className="font-clinical text-2xl sm:text-3xl font-bold text-[#2B221B] mt-1">
                  {trendSummary.avgSbp !== null && trendSummary.avgDbp !== null ? (
                    <>
                      {trendSummary.avgSbp}/{trendSummary.avgDbp}{' '}
                      <span className="text-xs font-normal text-[#786757]">mmHg</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>

            {/* Chart Mode Toggle: Glucose vs Blood Pressure */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="inline-flex items-center gap-1 bg-[#EFE8DA] p-1 rounded-xl border border-[#E2D6BF]">
                <button
                  type="button"
                  onClick={() => setChartMode('glucose')}
                  className={`min-h-[36px] px-3 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                    chartMode === 'glucose'
                      ? 'bg-[#FFFDF9] text-[#2B221B] shadow-2xs'
                      : 'text-[#6E5E4F]'
                  }`}
                >
                  <Droplet className="w-3.5 h-3.5 text-[#C46B14]" />
                  <span>血糖曲線</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bp')}
                  className={`min-h-[36px] px-3 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                    chartMode === 'bp'
                      ? 'bg-[#FFFDF9] text-[#2B221B] shadow-2xs'
                      : 'text-[#6E5E4F]'
                  }`}
                >
                  <HeartPulse className="w-3.5 h-3.5 text-[#C23B55]" />
                  <span>血壓雙線</span>
                </button>
              </div>
            </div>

            {/* GLUCOSE AUTO-ZOOM HIGH-CONTRAST CHART */}
            {chartMode === 'glucose' &&
              (trendSummary.gLogs.length >= 2 ? (
                <div className="space-y-2.5">
                  {(() => {
                    const pts = trendSummary.gLogs.slice(-12);
                    const vals = pts.map((p) => p.glucose || 100);
                    const rawMin = Math.min(...vals);
                    const rawMax = Math.max(...vals);
                    const swing = rawMax - rawMin;
                    const hasDanger = pts.some(
                      (p) => evaluateGlucoseStatus(p.glucose || 100, p.slot).level === 'danger'
                    );
                    const hasWarning = pts.some(
                      (p) => evaluateGlucoseStatus(p.glucose || 100, p.slot).level === 'warning'
                    );

                    let minG = Math.max(40, Math.floor((rawMin - 14) / 10) * 10);
                    let maxG = Math.min(320, Math.ceil((rawMax + 18) / 10) * 10);
                    if (maxG - minG < 60) {
                      const pad = Math.ceil((60 - (maxG - minG)) / 2 / 5) * 5;
                      minG = Math.max(40, minG - pad);
                      maxG = Math.min(320, maxG + pad);
                    }

                    const plotTop = 26;
                    const plotBottom = 186;
                    const plotHeight = plotBottom - plotTop;
                    const plotLeft = 42;
                    const plotRight = 358;
                    const plotWidth = plotRight - plotLeft;

                    const toY = (val: number) => {
                      const clamped = Math.min(maxG, Math.max(minG, val));
                      return plotBottom - ((clamped - minG) / (maxG - minG)) * plotHeight;
                    };

                    const clampBand = (low: number, high: number) => {
                      const bLow = Math.max(minG, low);
                      const bHigh = Math.min(maxG, high);
                      if (bHigh <= bLow) return null;
                      const yTop = toY(bHigh);
                      const yBot = toY(bLow);
                      return { y: yTop, height: Math.max(0, yBot - yTop) };
                    };

                    const bandDangerHigh = clampBand(126, maxG);
                    const bandWarning = clampBand(100, 126);
                    const bandSafe = clampBand(70, 100);
                    const bandDangerLow = clampBand(minG, 70);

                    const stepX = pts.length > 1 ? (plotWidth - 28) / (pts.length - 1) : 0;
                    const coords = pts.map((p, i) => {
                      const g = p.glucose || 100;
                      const st = evaluateGlucoseStatus(g, p.slot);
                      return { p, g, st, cx: plotLeft + 14 + i * stepX, cy: toY(g) };
                    });

                    const levelRank = (lvl: string) =>
                      lvl === 'danger' ? 2 : lvl === 'warning' ? 1 : 0;
                    const levelColor = (lvl: string) =>
                      lvl === 'danger' ? '#C23B55' : lvl === 'warning' ? '#D97B18' : '#4E7A2E';

                    const areaPath =
                      `M ${coords[0].cx},${plotBottom} ` +
                      coords.map((c) => `L ${c.cx},${c.cy}`).join(' ') +
                      ` L ${coords[coords.length - 1].cx},${plotBottom} Z`;

                    const refLines = [
                      { val: 140, color: '#C23B55', dash: '5 3' },
                      { val: 126, color: '#C23B55', dash: '3 3' },
                      { val: 100, color: '#C46B14', dash: '4 3' },
                      { val: 70, color: '#C23B55', dash: '4 3' },
                    ].filter((r) => r.val > minG + 4 && r.val < maxG - 4);

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs sm:text-sm font-bold text-[#2B221B]">
                            血糖變化曲線（自動放大波動）
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-[#6E5E4F]">
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#4E7A2E] inline-block" />
                              理想
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#D97B18] inline-block" />
                              偏高/波動
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rotate-45 bg-[#C23B55] inline-block" />
                              紅字警戒
                            </span>
                          </div>
                        </div>

                        {(hasDanger || swing >= 20) && (
                          <div
                            className={`p-3 rounded-2xl border text-xs sm:text-sm font-bold leading-snug flex items-start gap-2 ${
                              hasDanger || swing >= 35
                                ? 'bg-[#FDF0F2] border-[#F0B1BE] text-[#9A2740]'
                                : 'bg-[#FFF4DF] border-[#F2CB87] text-[#8F4A08]'
                            }`}
                          >
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                              {hasDanger
                                ? `偵測到紅字高／低血糖（區間 ${rawMin}–${rawMax} mg/dL，落差 ${swing} mg/dL），請留意飲食並攜帶回診追蹤。`
                                : `血糖高低落差達 ${swing} mg/dL（${rawMin} → ${rawMax}），波動已超過 20，建議檢視餐食澱粉與作息。`}
                            </span>
                          </div>
                        )}

                        <div className="w-full rounded-2xl bg-[#FFFDF9] border border-[#E7DEC9] p-2">
                          <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                            <defs>
                              <linearGradient id="glucoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                  offset="0%"
                                  stopColor={hasDanger ? '#C23B55' : hasWarning ? '#D97B18' : '#4E7A2E'}
                                  stopOpacity="0.2"
                                />
                                <stop
                                  offset="100%"
                                  stopColor={hasDanger ? '#C23B55' : hasWarning ? '#D97B18' : '#4E7A2E'}
                                  stopOpacity="0.02"
                                />
                              </linearGradient>
                            </defs>

                            {bandDangerHigh && (
                              <>
                                <rect
                                  x={plotLeft}
                                  y={bandDangerHigh.y}
                                  width={plotWidth}
                                  height={bandDangerHigh.height}
                                  fill="#FDF0F2"
                                />
                                {bandDangerHigh.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandDangerHigh.y + 12}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#C23B55"
                                    opacity="0.7"
                                  >
                                    紅字警戒
                                  </text>
                                )}
                              </>
                            )}
                            {bandWarning && (
                              <>
                                <rect
                                  x={plotLeft}
                                  y={bandWarning.y}
                                  width={plotWidth}
                                  height={bandWarning.height}
                                  fill="#FFF4DF"
                                  opacity="0.72"
                                />
                                {bandWarning.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandWarning.y + 12}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#B86411"
                                    opacity="0.7"
                                  >
                                    偏高波動
                                  </text>
                                )}
                              </>
                            )}
                            {bandSafe && (
                              <>
                                <rect
                                  x={plotLeft}
                                  y={bandSafe.y}
                                  width={plotWidth}
                                  height={bandSafe.height}
                                  fill="#E7F0DC"
                                  opacity="0.65"
                                />
                                {bandSafe.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandSafe.y + bandSafe.height - 5}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#4E7A2E"
                                    opacity="0.7"
                                  >
                                    理想區
                                  </text>
                                )}
                              </>
                            )}
                            {bandDangerLow && (
                              <rect
                                x={plotLeft}
                                y={bandDangerLow.y}
                                width={plotWidth}
                                height={bandDangerLow.height}
                                fill="#FDF0F2"
                              />
                            )}

                            <text
                              x={plotLeft - 6}
                              y={plotTop + 4}
                              textAnchor="end"
                              fontSize="10"
                              className="fill-[#786757] font-clinical font-bold"
                            >
                              {maxG}
                            </text>
                            <text
                              x={plotLeft - 6}
                              y={plotBottom + 3}
                              textAnchor="end"
                              fontSize="10"
                              className="fill-[#786757] font-clinical font-bold"
                            >
                              {minG}
                            </text>

                            {refLines.map((r) => {
                              const ry = toY(r.val);
                              return (
                                <g key={r.val}>
                                  <line
                                    x1={plotLeft}
                                    y1={ry}
                                    x2={plotRight}
                                    y2={ry}
                                    stroke={r.color}
                                    strokeWidth="1.2"
                                    strokeDasharray={r.dash}
                                    opacity="0.8"
                                  />
                                  <text
                                    x={plotLeft - 6}
                                    y={ry + 3.5}
                                    textAnchor="end"
                                    fontSize="9.5"
                                    fontWeight="bold"
                                    fill={r.color}
                                    className="font-clinical"
                                  >
                                    {r.val}
                                  </text>
                                </g>
                              );
                            })}

                            <path d={areaPath} fill="url(#glucoseAreaGrad)" />

                            {coords.slice(1).map((c, idx) => {
                              const prev = coords[idx];
                              const segLevel =
                                levelRank(c.st.level) >= levelRank(prev.st.level)
                                  ? c.st.level
                                  : prev.st.level;
                              return (
                                <line
                                  key={`seg_${prev.p.id}_${c.p.id}`}
                                  x1={prev.cx}
                                  y1={prev.cy}
                                  x2={c.cx}
                                  y2={c.cy}
                                  stroke={levelColor(segLevel)}
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                />
                              );
                            })}

                            {coords.map(({ p, g, st, cx, cy }) => {
                              const dotColor = levelColor(st.level);
                              return (
                                <g key={p.id}>
                                  {st.level !== 'normal' && (
                                    <circle cx={cx} cy={cy} r="9.5" fill={dotColor} opacity="0.18" />
                                  )}
                                  {st.level === 'danger' ? (
                                    <rect
                                      x={cx - 5}
                                      y={cy - 5}
                                      width="10"
                                      height="10"
                                      rx="1.5"
                                      transform={`rotate(45 ${cx} ${cy})`}
                                      fill={dotColor}
                                      stroke="#FFFFFF"
                                      strokeWidth="2"
                                    />
                                  ) : (
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r="5.5"
                                      fill={dotColor}
                                      stroke="#FFFFFF"
                                      strokeWidth="2"
                                    />
                                  )}
                                  <text
                                    x={cx}
                                    y={cy - 11}
                                    textAnchor="middle"
                                    fontSize="11"
                                    fontWeight="700"
                                    fill={
                                      st.level === 'danger'
                                        ? '#A82E46'
                                        : st.level === 'warning'
                                        ? '#9E520B'
                                        : '#2F4D1A'
                                    }
                                    className="font-clinical"
                                  >
                                    {g}
                                  </text>
                                  <text
                                    x={cx}
                                    y="208"
                                    textAnchor="middle"
                                    fontSize="9.5"
                                    className="font-clinical fill-[#786757]"
                                  >
                                    {p.dateStr.slice(5)}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F6F0E4] text-center text-sm text-[#786757]">
                  累積 2 筆以上血糖紀錄即可自動繪製趨勢折線圖。
                </div>
              ))}

            {/* BLOOD PRESSURE DUAL-LINE CHART (NEW IN V2) */}
            {chartMode === 'bp' &&
              (trendSummary.bLogs.length >= 2 ? (
                <div className="space-y-2.5">
                  {(() => {
                    const pts = trendSummary.bLogs.slice(-12);
                    const allVals = pts.flatMap((p) => [p.systolicBP || 120, p.diastolicBP || 80]);
                    const minBP = Math.max(40, Math.floor((Math.min(...allVals, 70) - 10) / 10) * 10);
                    const maxBP = Math.min(220, Math.ceil((Math.max(...allVals, 135) + 12) / 10) * 10);
                    const plotTop = 26;
                    const plotBottom = 186;
                    const plotHeight = plotBottom - plotTop;
                    const plotLeft = 42;
                    const plotRight = 358;
                    const plotWidth = plotRight - plotLeft;
                    const toY = (v: number) =>
                      plotBottom - ((Math.min(maxBP, Math.max(minBP, v)) - minBP) / (maxBP - minBP)) * plotHeight;
                    const stepX = pts.length > 1 ? (plotWidth - 28) / (pts.length - 1) : 0;
                    const sbpLine = pts
                      .map((p, i) => `${plotLeft + 14 + i * stepX},${toY(p.systolicBP || 120)}`)
                      .join(' ');
                    const dbpLine = pts
                      .map((p, i) => `${plotLeft + 14 + i * stepX},${toY(p.diastolicBP || 80)}`)
                      .join(' ');

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs sm:text-sm font-bold text-[#2B221B]">
                            血壓雙線趨勢（實線收縮壓／虛線舒張壓）
                          </div>
                          <div className="flex items-center gap-3 text-[11px] font-bold text-[#6E5E4F]">
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-0.5 bg-[#C23B55] inline-block" />
                              收縮壓
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-0.5 border-t-2 border-dashed border-[#4E7A2E] inline-block" />
                              舒張壓
                            </span>
                          </div>
                        </div>

                        <div className="w-full rounded-2xl bg-[#FFFDF9] border border-[#E7DEC9] p-2">
                          <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                            {/* 130 & 80 Guidelines */}
                            {[
                              { val: 130, color: '#C23B55', label: '130' },
                              { val: 80, color: '#4E7A2E', label: '80' },
                            ]
                              .filter((r) => r.val > minBP && r.val < maxBP)
                              .map((r) => (
                                <g key={r.val}>
                                  <line
                                    x1={plotLeft}
                                    y1={toY(r.val)}
                                    x2={plotRight}
                                    y2={toY(r.val)}
                                    stroke={r.color}
                                    strokeWidth="1.15"
                                    strokeDasharray="4 3"
                                    opacity="0.7"
                                  />
                                  <text
                                    x={plotLeft - 6}
                                    y={toY(r.val) + 3.5}
                                    textAnchor="end"
                                    fontSize="9.5"
                                    fontWeight="bold"
                                    fill={r.color}
                                    className="font-clinical"
                                  >
                                    {r.label}
                                  </text>
                                </g>
                              ))}

                            <polyline
                              fill="none"
                              stroke="#C23B55"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={sbpLine}
                            />
                            <polyline
                              fill="none"
                              stroke="#4E7A2E"
                              strokeWidth="2.6"
                              strokeDasharray="6 4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={dbpLine}
                            />

                            {pts.map((p, i) => {
                              const cx = plotLeft + 14 + i * stepX;
                              const cyS = toY(p.systolicBP || 120);
                              const cyD = toY(p.diastolicBP || 80);
                              return (
                                <g key={p.id}>
                                  <circle cx={cx} cy={cyS} r="4.8" fill="#C23B55" stroke="#FFF" strokeWidth="1.8" />
                                  <text
                                    x={cx}
                                    y={cyS - 9}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fontWeight="bold"
                                    fill="#A82E46"
                                    className="font-clinical"
                                  >
                                    {p.systolicBP}
                                  </text>
                                  <circle cx={cx} cy={cyD} r="4.5" fill="#4E7A2E" stroke="#FFF" strokeWidth="1.8" />
                                  <text
                                    x={cx}
                                    y={cyD + 14}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fontWeight="bold"
                                    fill="#3B5E22"
                                    className="font-clinical"
                                  >
                                    {p.diastolicBP}
                                  </text>
                                  <text
                                    x={cx}
                                    y="212"
                                    textAnchor="middle"
                                    fontSize="9.5"
                                    className="font-clinical fill-[#786757]"
                                  >
                                    {p.dateStr.slice(5)}
                                  </text>
                                </g>
                              );
                            })}
                          </svg>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#F6F0E4] text-center text-sm text-[#786757]">
                  累積 2 筆以上血壓紀錄即可自動繪製血壓雙線趨勢圖。
                </div>
              ))}

            {/* Export / Sample / Backup Action Bar */}
            <div className="pt-3 border-t border-[#EFE7D7] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrintLogbook}
                className="min-h-[44px] px-4 text-sm font-bold text-white bg-[#C23B55] hover:bg-[#A82E46] rounded-xl flex items-center gap-1.5 shadow-2xs"
              >
                <FileDown className="w-4 h-4" />
                <span>匯出 MD 回診紀錄表</span>
              </button>
              <button
                type="button"
                onClick={triggerLoadSample}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#8F4A08] bg-[#FFF4DF] hover:bg-[#FCE8C2] border border-[#EBC074] rounded-xl flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>載入 6 天範例</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                disabled={logs.length === 0}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#5B4C3E] bg-[#F6F0E4] hover:bg-[#EFE7D7] border border-[#E2D6BF] rounded-xl flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>備份 JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#5B4C3E] bg-[#F6F0E4] hover:bg-[#EFE7D7] border border-[#E2D6BF] rounded-xl flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>匯入換機</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </section>

          {/* Complete Chronological Paper Booklet List */}
          <section className="techo-paper rounded-3xl p-4 sm:p-6 border border-[#E7DEC9] space-y-3.5">
            <h3 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B] flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-[#4E7A2E]" />
              <span>完整紀錄清單（共 {sortedLogs.length} 筆）</span>
            </h3>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#3B5E22] bg-[#E7F0DC] px-3 py-2 rounded-xl">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-[#786757]">
                  手帳本還是空白的，快去「今日打卡」寫下第一筆紀錄。
                </p>
                <button
                  type="button"
                  onClick={triggerLoadSample}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFF4DF] border border-[#EBC074] text-sm font-bold text-[#8F4A08] inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>載入 6 天範例體驗</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedLogs.map((log) => {
                  const gEval =
                    log.glucose !== undefined ? evaluateGlucoseStatus(log.glucose, log.slot) : null;
                  const bEval =
                    log.systolicBP !== undefined && log.diastolicBP !== undefined
                      ? evaluateBPStatus(log.systolicBP, log.diastolicBP)
                      : null;
                  const SlotIcon = SLOT_ICONS[log.slot];

                  return (
                    <article
                      key={log.id}
                      className="p-4 rounded-2xl bg-[#F7F2E7] border border-[#EAE0CC] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#6E5E4F] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#2B221B]">
                            {log.dateStr} {log.timeStr}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFDF9] border border-[#E5DAC5] text-[#4E4033] text-xs">
                            <SlotIcon className="w-3 h-3 text-[#4E7A2E]" />
                            {SLOT_LABELS[log.slot].label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(log)}
                            className="min-w-[36px] min-h-[36px] rounded-lg text-[#6E5E4F] hover:text-[#4E7A2E] hover:bg-[#FFFDF9] flex items-center justify-center transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(log.id)}
                            className="min-w-[36px] min-h-[36px] rounded-lg text-[#9A8A79] hover:text-[#C23B55] hover:bg-[#FFFDF9] flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {log.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-[#FFFDF9] px-3 py-1.5 rounded-xl border border-[#E5DAC5]">
                            <Droplet className="w-3.5 h-3.5 text-[#C46B14]" />
                            <span className="text-xs font-bold text-[#6E5E4F]">血糖</span>
                            <span className="font-clinical text-lg font-bold text-[#2B221B]">
                              {log.glucose}
                            </span>
                            <span
                              className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                                gEval.level === 'danger'
                                  ? 'bg-[#FDF0F2] text-[#A82E46]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#FFF4DF] text-[#9E520B]'
                                  : 'bg-[#E7F0DC] text-[#3B5E22]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}
                        {log.systolicBP !== undefined && log.diastolicBP !== undefined && bEval && (
                          <div className="flex items-center gap-1.5 bg-[#FFFDF9] px-3 py-1.5 rounded-xl border border-[#E5DAC5]">
                            <HeartPulse className="w-3.5 h-3.5 text-[#C23B55]" />
                            <span className="text-xs font-bold text-[#6E5E4F]">血壓</span>
                            <span className="font-clinical text-lg font-bold text-[#2B221B]">
                              {log.systolicBP}/{log.diastolicBP}
                            </span>
                            {log.pulse !== undefined && (
                              <span className="text-xs font-clinical text-[#786757]">
                                {log.pulse} bpm
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {(log.tags.length > 0 || log.note) && (
                        <div className="text-xs sm:text-sm text-[#5B4C3E]">
                          {[...log.tags, log.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(log)}
                        className="w-full text-left pt-2 border-t border-[#EAE0CC] text-xs sm:text-sm text-[#3B5E22] font-medium flex items-center justify-between gap-2"
                      >
                        <span className="truncate flex items-center gap-1.5">
                          <MessageCircleHeart className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {log.aiEncouragement || log.encouragementText}
                          </span>
                        </span>
                        <span className="shrink-0 font-bold underline">看卡片</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= SUB-TAB 3: STAMP CALENDAR & Q-BADGES ================= */}
      {subTab === 'rewards' && (
        <div className="space-y-5">
          {/* Monthly Japanese Stamp Calendar */}
          <section className="techo-paper rounded-3xl p-4 sm:p-6 border border-[#E7DEC9] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#4E7A2E]" />
                <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B]">
                  日系手帳月曆集章本
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="上個月"
                  onClick={() =>
                    setCalendarMonth((prev) =>
                      prev.month === 0
                        ? { year: prev.year - 1, month: 11 }
                        : { year: prev.year, month: prev.month - 1 }
                    )
                  }
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-[#F6F0E4] border border-[#E5DAC5] flex items-center justify-center hover:bg-[#EFE7D7]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2.5 font-clinical font-bold text-sm text-[#2B221B]">
                  {calendarMonth.year} / {String(calendarMonth.month + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  aria-label="下個月"
                  onClick={() =>
                    setCalendarMonth((prev) =>
                      prev.month === 11
                        ? { year: prev.year + 1, month: 0 }
                        : { year: prev.year, month: prev.month + 1 }
                    )
                  }
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-[#F6F0E4] border border-[#E5DAC5] flex items-center justify-center hover:bg-[#EFE7D7]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                <div key={w} className="text-xs font-bold text-[#786757] py-1">
                  {w}
                </div>
              ))}
              {calendarDays.map((cell, idx) => {
                if (cell.day === null) {
                  return <div key={`empty_${idx}`} className="h-12" />;
                }
                const hasLog = (cell.count || 0) > 0;
                return (
                  <div
                    key={cell.dateStr}
                    className={`h-13 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      hasLog
                        ? 'bg-[#E7F0DC] border-[#7BA23F] text-[#2F4D1A]'
                        : cell.isToday
                        ? 'bg-[#FFF4DF] border-[#E7B55D] text-[#2B221B]'
                        : 'bg-[#F8F3EA] border-[#ECE3D2] text-[#8A7968]'
                    }`}
                  >
                    <span className="font-clinical text-xs font-bold leading-none">
                      {cell.day}
                    </span>
                    <span className="text-sm leading-none mt-1">
                      {hasLog ? ((cell.count || 0) >= 2 ? '🌸' : '🐾') : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-xs sm:text-sm text-[#6E5E4F] flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>🐾 每日 1 筆打卡 · 🌸 每日 2 筆以上（早晚雙打卡）</span>
              <span className="font-bold text-[#3B5E22]">
                累計已打卡 {stats.uniqueDays} 天
              </span>
            </div>
          </section>

          {/* Q-Version Badge Collection Wall */}
          <section className="techo-paper rounded-3xl p-4 sm:p-6 border border-[#E7DEC9] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#C46B14]" />
                <div>
                  <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B]">
                    Ｑ版健康徽章收藏館
                  </h2>
                  <p className="text-xs text-[#786757]">
                    每天打卡收集印章，解鎖專屬里程碑徽章
                  </p>
                </div>
              </div>
              <span className="text-sm font-clinical font-bold text-[#3B5E22] bg-[#E7F0DC] px-3 py-1 rounded-full">
                {stats.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = stats.unlockedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    style={{
                      backgroundColor: unlocked ? badge.bgTint : '#F7F2E7',
                      borderColor: unlocked ? badge.borderTint : '#EAE0CC',
                    }}
                    className={`p-3.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-between ${
                      unlocked ? 'shadow-xs' : 'opacity-60 grayscale'
                    }`}
                  >
                    <div className="text-3xl my-1">{badge.emoji}</div>
                    <div>
                      <div className="text-sm font-bold text-[#2B221B] leading-snug">
                        {badge.title}
                      </div>
                      <div className="text-xs text-[#6E5E4F] mt-0.5 leading-snug">
                        {badge.criteriaText}
                      </div>
                    </div>
                    <div
                      className={`mt-2 text-xs font-bold flex items-center gap-1 ${
                        unlocked ? 'text-[#3B5E22]' : 'text-[#8A7968]'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已獲得</span>
                        </>
                      ) : (
                        <span>未解鎖</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Edit Past Log Entry Modal */}
      <EditLogModal
        entry={editingEntry}
        onSave={(updated) => {
          onUpdateLog(updated);
          setEditingEntry(null);
          setEditNotice(`已更新 ${updated.dateStr} ${updated.timeStr} 的紀錄。`);
          window.setTimeout(() => setEditNotice(null), 3500);
        }}
        onClose={() => setEditingEntry(null)}
      />
    </div>
  );
};
