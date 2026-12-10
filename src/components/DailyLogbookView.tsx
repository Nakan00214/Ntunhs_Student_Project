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
  Printer,
  ChevronLeft,
  ChevronRight,
  Check,
  BookOpen,
  Pencil,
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

  // History filter & Calendar month navigation
  const [trendRange, setTrendRange] = useState<7 | 30>(7);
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
      setFormError('請至少勾選一項「記錄血糖」或「記錄血壓」喔！');
      return;
    }
    if (recordGlucose && (glucoseVal < 30 || glucoseVal > 600)) {
      setFormError('血糖數值請介於 30～600 mg/dL 之間。');
      return;
    }
    if (recordBP && (sbpVal < 60 || sbpVal > 250 || dbpVal < 30 || dbpVal > 160)) {
      setFormError('血壓數值超出合理範圍，請確認後再儲存。');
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

  // Next streak milestone calculation
  const nextMilestone = useMemo(() => {
    const targets = [3, 7, 14, 30, 60, 100];
    return targets.find((t) => t > stats.currentStreak) || stats.currentStreak + 30;
  }, [stats.currentStreak]);

  // Sorted logs newest first
  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => b.timestamp - a.timestamp),
    [logs]
  );

  // Filtered trend data (chronological oldest -> newest)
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

  // Calendar days calculation
  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay(); // 0=Sun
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
        setImportNotice(`已成功匯入 ${valid.length} 筆紀錄！`);
      } catch {
        setImportNotice('讀取備份檔失敗，請確認檔案未損毀。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Current preview status
  const liveGlucoseEval = evaluateGlucoseStatus(glucoseVal, slot);
  const liveBPEval = evaluateBPStatus(sbpVal, dbpVal);

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5">
      {/* Top Streak & Stamp Status Card */}
      <div className="relative bg-white rounded-3xl p-4 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper overflow-hidden">
        <div className="absolute -top-3 left-8 w-24 h-5 washi-tape-matcha rounded-xs rotate-[-1deg]" />
        <div className="absolute -top-3 right-8 w-24 h-5 washi-tape-yamabuki rounded-xs rotate-[2deg]" />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <motion.div
              key={stats.currentStreak}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              className="w-14 h-14 rounded-2xl bg-[#FFF3D2] border-2 border-[#F6C555] flex flex-col items-center justify-center shrink-0"
            >
              <span className="text-xl leading-none">🔥</span>
              <span className="font-mono tabular-nums text-base font-black text-[#A85F18] leading-tight mt-0.5">
                {stats.currentStreak}天
              </span>
            </motion.div>
            <div>
              <div className="text-base sm:text-lg font-black text-[#3E3228] leading-snug">
                {stats.currentStreak === 0
                  ? '蓋下今天的第一枚健康印章吧！'
                  : `太棒了！已連續紀錄 ${stats.currentStreak} 天`}
              </div>
              <div className="text-xs sm:text-sm text-[#6B5A4B] mt-0.5">
                今日已記 <strong className="font-mono text-[#4B682E]">{stats.todayCount}</strong> 筆 · 已解鎖{' '}
                <strong className="font-mono text-[#C87624]">{stats.unlockedBadgeIds.length}</strong> /{' '}
                {BADGE_DEFINITIONS.length} 枚徽章
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onLoadSampleSixDays();
              setImportNotice('✨ 已一次載入過去 6 天連續範例紀錄！可到「紀錄本」看趨勢曲線或再打卡解鎖 7 天徽章。');
              window.setTimeout(() => setImportNotice(null), 4500);
            }}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FFF6EB] hover:bg-[#FCECD8] border-2 border-[#F6D3AC] text-xs sm:text-sm font-black text-[#A85F18] transition-colors active:scale-95 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>載入 6 天範例</span>
          </button>
        </div>

        {importNotice && (
          <div className="mt-3 text-xs sm:text-sm font-bold text-[#4B682E] bg-[#E2EAC8]/70 border border-[#C3D899] px-3 py-2 rounded-xl">
            {importNotice}
          </div>
        )}

        {/* Next Badge Progress Bar */}
        <div className="mt-4 pt-3 border-t border-[#FAF5EE]">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-[#6B5A4B] mb-1.5">
            <span>距離下個連續里程碑（{nextMilestone} 天）</span>
            <span className="font-mono tabular-nums text-[#4B682E]">
              {Math.min(stats.currentStreak, nextMilestone)} / {nextMilestone} 天
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#EFE7D8] rounded-full overflow-hidden">
            <motion.div
              initial={false}
              animate={{
                width: `${Math.min(100, (stats.currentStreak / nextMilestone) * 100)}%`,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full bg-[#7BA23F] rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Sub-Navigation Pills (Segmented Bar) */}
      <div className="grid grid-cols-3 gap-1 sm:gap-1.5 bg-white p-1.5 rounded-2xl border-2 border-[#EADFC9] shadow-2xs">
        <button
          type="button"
          onClick={() => setSubTab('record')}
          className={`min-h-[44px] px-1.5 sm:px-2 text-xs sm:text-sm font-black rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap ${
            subTab === 'record'
              ? 'bg-[#7BA23F] text-white shadow-2xs'
              : 'text-[#6B5A4B] hover:bg-[#FAF5EE]'
          }`}
        >
          <PenLine className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>今日打卡</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`min-h-[44px] px-1.5 sm:px-2 text-xs sm:text-sm font-black rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap ${
            subTab === 'history'
              ? 'bg-[#7BA23F] text-white shadow-2xs'
              : 'text-[#6B5A4B] hover:bg-[#FAF5EE]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>紀錄本{logs.length > 0 ? ` (${logs.length})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('rewards')}
          className={`min-h-[44px] px-1.5 sm:px-2 text-xs sm:text-sm font-black rounded-xl transition-all flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap ${
            subTab === 'rewards'
              ? 'bg-[#7BA23F] text-white shadow-2xs'
              : 'text-[#6B5A4B] hover:bg-[#FAF5EE]'
          }`}
        >
          <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>集章徽章</span>
        </button>
      </div>

      {/* ================= SUB-TAB 1: QUICK DAILY LOG FORM ================= */}
      {subTab === 'record' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-4 sm:p-7 border-2 border-[#EADFC9] shadow-sm techo-paper space-y-5 sm:space-y-6"
          >
            {/* Step 1: Measurement Slot */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                <label className="text-sm sm:text-base font-black text-[#3E3228]">
                  1. 這次是什麼時候量的？
                </label>
                <span className="text-xs font-mono text-[#8A7968]">
                  {formatLocalDate()} {formatLocalTime()}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(Object.keys(SLOT_LABELS) as MeasurementSlot[]).map((key, idx) => {
                  const info = SLOT_LABELS[key];
                  const active = slot === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSlot(key)}
                      className={`min-h-[46px] px-2.5 sm:px-3 py-2 rounded-2xl border-2 text-sm font-black transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-[#7BA23F] text-white border-[#688D32] shadow-2xs'
                          : 'bg-[#FAF5EE] text-[#5D4E37] border-[#EBE4D8] hover:bg-[#F3EFE6]'
                      }`}
                    >
                      <span>{info.emoji}</span>
                      <span>{info.short}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs sm:text-sm text-[#7D6B58] mt-2">
                💡 {SLOT_LABELS[slot].hint}
              </p>
            </div>

            {/* Step 2: Glucose Input Section */}
            <div className="p-3.5 sm:p-5 rounded-2xl bg-[#FAF5EE] border-2 border-[#EBE4D8] space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordGlucose}
                    onChange={(e) => setRecordGlucose(e.target.checked)}
                    className="w-5 h-5 accent-[#7BA23F] rounded shrink-0"
                  />
                  <span className="text-sm sm:text-base font-black text-[#3E3228] leading-snug">
                    🍬 記錄血糖{' '}
                    <span className="text-xs sm:text-sm font-bold text-[#7D6B58] whitespace-nowrap">
                      (mg/dL)
                    </span>
                  </span>
                </label>
                {recordGlucose && (
                  <span
                    className={`text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${
                      liveGlucoseEval.level === 'danger'
                        ? 'bg-[#FDE8E9] text-[#B84A66]'
                        : liveGlucoseEval.level === 'warning'
                        ? 'bg-[#FFF3D2] text-[#A85F18]'
                        : 'bg-[#E2EAC8] text-[#4B682E]'
                    }`}
                  >
                    {liveGlucoseEval.label}
                  </span>
                )}
              </div>

              {recordGlucose && (
                <>
                  <div className="grid grid-cols-[38px_38px_minmax(0,1fr)_38px_38px] sm:flex sm:items-center sm:justify-between items-center gap-1.5 sm:gap-2 w-full">
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 5))}
                      className="h-11 sm:min-w-[44px] sm:px-2.5 rounded-xl bg-white border-2 border-[#E8DFC8] text-xs sm:text-sm font-black text-[#5D4E37] active:scale-95 flex items-center justify-center shrink-0"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      aria-label="減少血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                      className="h-11 sm:min-w-[44px] rounded-xl bg-white border-2 border-[#E8DFC8] text-[#5D4E37] active:scale-95 flex items-center justify-center shrink-0"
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
                      className="w-full min-w-0 sm:w-28 h-12 px-1 text-center font-mono tabular-nums text-xl sm:text-3xl font-black text-[#3E3228] bg-white border-2 border-[#DFD3BC] rounded-2xl focus:outline-none focus:border-[#7BA23F]"
                    />

                    <button
                      type="button"
                      aria-label="增加血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                      className="h-11 sm:min-w-[44px] rounded-xl bg-white border-2 border-[#E8DFC8] text-[#5D4E37] active:scale-95 flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                      className="h-11 sm:min-w-[44px] sm:px-2.5 rounded-xl bg-white border-2 border-[#E8DFC8] text-xs sm:text-sm font-black text-[#5D4E37] active:scale-95 flex items-center justify-center shrink-0"
                    >
                      +5
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B5A4B] leading-snug">
                    {liveGlucoseEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 3: Blood Pressure Input Section */}
            <div className="p-3.5 sm:p-5 rounded-2xl bg-[#FAF5EE] border-2 border-[#EBE4D8] space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordBP}
                    onChange={(e) => setRecordBP(e.target.checked)}
                    className="w-5 h-5 accent-[#7BA23F] rounded shrink-0"
                  />
                  <span className="text-sm sm:text-base font-black text-[#3E3228] leading-snug">
                    🚰 記錄血壓與脈搏{' '}
                    <span className="text-xs sm:text-sm font-bold text-[#7D6B58] whitespace-nowrap">
                      (mmHg)
                    </span>
                  </span>
                </label>
                {recordBP && (
                  <span
                    className={`text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${
                      liveBPEval.level === 'danger'
                        ? 'bg-[#FDE8E9] text-[#B84A66]'
                        : liveBPEval.level === 'warning'
                        ? 'bg-[#FFF3D2] text-[#A85F18]'
                        : 'bg-[#E2EAC8] text-[#4B682E]'
                    }`}
                  >
                    {liveBPEval.label}
                  </span>
                )}
              </div>

              {recordBP && (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    <div className="bg-white p-2 sm:p-2.5 rounded-2xl border border-[#E8DFC8] text-center min-w-0">
                      <label
                        htmlFor="log-sbp"
                        className="block mb-1.5 leading-tight"
                      >
                        <span className="text-xs sm:text-sm font-black text-[#3E3228] block whitespace-nowrap">
                          收縮壓
                        </span>
                        <span className="text-[11px] font-bold text-[#8A7968] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-mono tabular-nums text-lg sm:text-2xl font-black text-[#3E3228] bg-[#FAF5EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7BA23F]"
                      />
                    </div>

                    <div className="bg-white p-2 sm:p-2.5 rounded-2xl border border-[#E8DFC8] text-center min-w-0">
                      <label
                        htmlFor="log-dbp"
                        className="block mb-1.5 leading-tight"
                      >
                        <span className="text-xs sm:text-sm font-black text-[#3E3228] block whitespace-nowrap">
                          舒張壓
                        </span>
                        <span className="text-[11px] font-bold text-[#8A7968] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-mono tabular-nums text-lg sm:text-2xl font-black text-[#3E3228] bg-[#FAF5EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7BA23F]"
                      />
                    </div>

                    <div className="bg-white p-2 sm:p-2.5 rounded-2xl border border-[#E8DFC8] text-center min-w-0">
                      <label
                        htmlFor="log-pulse"
                        className="block mb-1.5 leading-tight"
                      >
                        <span className="text-xs sm:text-sm font-black text-[#3E3228] block whitespace-nowrap">
                          脈搏
                        </span>
                        <span className="text-[11px] font-bold text-[#8A7968] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-mono tabular-nums text-lg sm:text-2xl font-black text-[#3E3228] bg-[#FAF5EE] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7BA23F]"
                      />
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B5A4B] leading-snug">
                    {liveBPEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 4: Quick Life Tags & Optional Note */}
            <div className="space-y-3">
              <label className="text-sm sm:text-base font-black text-[#3E3228] block">
                2. 生活小標籤與備註（選填，回診超好用）
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_LIFE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all ${
                        active
                          ? 'bg-[#E2EAC8] border-[#7BA23F] text-[#395023]'
                          : 'bg-[#FAF5EE] border-[#EBE4D8] text-[#5D4E37] hover:bg-[#F3EFE6]'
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
                placeholder="例如：早餐喝無糖豆漿、晚餐多吃兩口飯…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[48px] px-4 py-2.5 text-base bg-[#FAF5EE] border-2 border-[#EBE4D8] rounded-2xl text-[#3E3228] placeholder:text-[#A89885] focus:outline-none focus:border-[#7BA23F]"
              />
            </div>

            {formError && (
              <div className="p-3.5 rounded-2xl bg-[#FDE8E9] border border-[#F4A7B9] text-sm font-bold text-[#9A2C46]">
                {formError}
              </div>
            )}

            {/* Primary Save & Stamp CTA */}
            <button
              type="submit"
              className="w-full min-h-[56px] px-6 py-3.5 text-base sm:text-lg font-black text-white bg-[#7BA23F] hover:bg-[#688D32] active:scale-[0.98] rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>💮 蓋上今日印章・儲存紀錄</span>
            </button>
          </form>

          {/* Live Paper-Style Saved Records Booklet (always visible right below form) */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-black text-[#3E3228]">
                📒 我的血糖血壓紀錄本
                {sortedLogs.length > 0 && (
                  <span className="ml-1.5 text-xs font-mono font-bold text-[#4B682E] bg-[#E2EAC8] px-2 py-0.5 rounded-full">
                    {sortedLogs.length} 筆
                  </span>
                )}
              </h3>
              {sortedLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSubTab('history')}
                  className="text-xs sm:text-sm font-black text-[#5A7A3A] underline underline-offset-4 flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>趨勢與全部紀錄</span>
                </button>
              )}
            </div>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#4B682E] bg-[#E2EAC8]/60 px-3 py-2 rounded-xl">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#FAF5EE] border border-dashed border-[#DFD3BC] text-center space-y-2.5">
                <p className="text-xs sm:text-sm text-[#7D6B58]">
                  還沒有紀錄喔！填好上方數值並按下「蓋上今日印章」，紀錄就會立刻寫進這本手帳裡。
                </p>
                <button
                  type="button"
                  onClick={onLoadSampleSixDays}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#FFF6EB] hover:bg-[#FCECD8] border border-[#F6D3AC] text-xs font-black text-[#A85F18]"
                >
                  ✨ 先載入 6 天範例看看效果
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

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#6B5A4B]">
                          <span className="font-mono">{item.dateStr}</span> {item.timeStr} ·{' '}
                          <span className="text-[#3E3228]">
                            {SLOT_LABELS[item.slot].emoji} {SLOT_LABELS[item.slot].short}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(item)}
                            className="min-w-[32px] min-h-[32px] rounded-lg text-[#7D6B58] hover:text-[#4B682E] hover:bg-white flex items-center justify-center"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(item.id)}
                            className="min-w-[32px] min-h-[32px] rounded-lg text-[#A89885] hover:text-[#B84A66] hover:bg-white flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {item.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#EBE4D8]">
                            <span className="text-xs font-bold text-[#6B5A4B]">🍬 血糖</span>
                            <span className="font-mono tabular-nums text-base font-black text-[#3E3228]">
                              {item.glucose}
                            </span>
                            <span
                              className={`text-[11px] font-black px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                                gEval.level === 'danger'
                                  ? 'bg-[#FDE8E9] text-[#B84A66]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#FFF3D2] text-[#A85F18]'
                                  : 'bg-[#E2EAC8] text-[#4B682E]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}

                        {item.systolicBP !== undefined &&
                          item.diastolicBP !== undefined &&
                          bEval && (
                            <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#EBE4D8]">
                              <span className="text-xs font-bold text-[#6B5A4B]">🚰 血壓</span>
                              <span className="font-mono tabular-nums text-base font-black text-[#3E3228]">
                                {item.systolicBP}/{item.diastolicBP}
                              </span>
                              {item.pulse !== undefined && (
                                <span className="text-xs font-mono text-[#7D6B58]">
                                  ♥{item.pulse}
                                </span>
                              )}
                            </div>
                          )}
                      </div>

                      {(item.tags.length > 0 || item.note) && (
                        <div className="text-xs text-[#5D4E37]">
                          {[...item.tags, item.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(item)}
                        className="w-full text-left pt-1.5 border-t border-[#EBE4D8] text-xs text-[#4B682E] font-medium flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          💬 {item.aiEncouragement || item.encouragementText}
                        </span>
                        <span className="shrink-0 font-bold underline">重溫鼓勵</span>
                      </button>
                    </div>
                  );
                })}

                {sortedLogs.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setSubTab('history')}
                    className="w-full min-h-[42px] rounded-xl bg-[#FAF5EE] hover:bg-[#F2ECE0] border border-[#EADFC9] text-xs sm:text-sm font-black text-[#4B682E]"
                  >
                    展開全部 {sortedLogs.length} 筆紀錄與趨勢圖 ›
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-TAB 2: TRENDS & BOOKLET HISTORY ================= */}
      {subTab === 'history' && (
        <div className="space-y-5">
          {/* Averages & Range Toggle */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-black text-[#3E3228]">
                📈 血糖與血壓趨勢本本
              </h2>
              <div className="flex items-center gap-1.5 bg-[#FAF5EE] p-1 rounded-xl border border-[#EBE4D8]">
                <button
                  type="button"
                  onClick={() => setTrendRange(7)}
                  className={`min-h-[38px] px-3 text-xs sm:text-sm font-black rounded-lg ${
                    trendRange === 7 ? 'bg-[#7BA23F] text-white' : 'text-[#6B5A4B]'
                  }`}
                >
                  近 7 天
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange(30)}
                  className={`min-h-[38px] px-3 text-xs sm:text-sm font-black rounded-lg ${
                    trendRange === 30 ? 'bg-[#7BA23F] text-white' : 'text-[#6B5A4B]'
                  }`}
                >
                  近 30 天
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm font-bold text-[#6B5A4B]">
                  近 {trendRange} 天平均血糖
                </div>
                <div className="font-mono tabular-nums text-2xl font-black text-[#3E3228] mt-1">
                  {trendSummary.avgG !== null ? (
                    <>
                      {trendSummary.avgG}{' '}
                      <span className="text-xs font-bold text-[#7D6B58]">mg/dL</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8]">
                <div className="text-xs sm:text-sm font-bold text-[#6B5A4B]">
                  近 {trendRange} 天平均血壓
                </div>
                <div className="font-mono tabular-nums text-2xl font-black text-[#3E3228] mt-1">
                  {trendSummary.avgSbp !== null && trendSummary.avgDbp !== null ? (
                    <>
                      {trendSummary.avgSbp}/{trendSummary.avgDbp}
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>

            {/* High-Contrast Auto-Zoom Glucose Trend Chart */}
            {trendSummary.gLogs.length >= 2 ? (
              <div className="pt-2 space-y-2.5">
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

                  // Dynamic auto-zoom Y-axis so a 20 mg/dL change produces strong visual slope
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
                    return {
                      p,
                      g,
                      st,
                      cx: plotLeft + 14 + i * stepX,
                      cy: toY(g),
                    };
                  });

                  const levelRank = (lvl: string) =>
                    lvl === 'danger' ? 2 : lvl === 'warning' ? 1 : 0;
                  const levelColor = (lvl: string) =>
                    lvl === 'danger' ? '#D94862' : lvl === 'warning' ? '#E08624' : '#5E8B2E';

                  const areaPath =
                    `M ${coords[0].cx},${plotBottom} ` +
                    coords.map((c) => `L ${c.cx},${c.cy}`).join(' ') +
                    ` L ${coords[coords.length - 1].cx},${plotBottom} Z`;

                  const refLines = [
                    { val: 140, label: '140 警戒', color: '#D94862', dash: '5 3' },
                    { val: 126, label: '126 紅線', color: '#D94862', dash: '3 3' },
                    { val: 100, label: '100 標準', color: '#C87624', dash: '4 3' },
                    { val: 70, label: '70 低糖', color: '#D94862', dash: '4 3' },
                  ].filter((r) => r.val > minG + 4 && r.val < maxG - 4);

                  return (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs sm:text-sm font-black text-[#3E3228]">
                          🍬 血糖變化曲線（自動放大波動）
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#6B5A4B]">
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#5E8B2E] inline-block" />
                            理想
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#E08624] inline-block" />
                            偏高/波動
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#D94862] inline-block" />
                            紅字警戒
                          </span>
                        </div>
                      </div>

                      {/* Fluctuation / Crisis Alert Banner */}
                      {(hasDanger || swing >= 20) && (
                        <div
                          className={`p-3 rounded-2xl border-2 text-xs sm:text-sm font-bold leading-snug flex flex-wrap items-center justify-between gap-2 ${
                            hasDanger || swing >= 35
                              ? 'bg-[#FDE8E9] border-[#F4A7B9] text-[#9A2C46]'
                              : 'bg-[#FFF3D2] border-[#F6C555] text-[#8F5212]'
                          }`}
                        >
                          <span>
                            {hasDanger
                              ? `🚨 偵測到紅字高／低血糖（區間 ${rawMin}–${rawMax} mg/dL，落差 ${swing} mg/dL），請留意飲食與回診追蹤！`
                              : `⚠️ 血糖上下落差達 ${swing} mg/dL（${rawMin} → ${rawMax}），波動已超過 20，建議檢視餐食澱粉與作息！`}
                          </span>
                        </div>
                      )}

                      {!hasDanger && swing < 20 && hasWarning && (
                        <div className="p-2.5 rounded-2xl bg-[#FFF6E5] border border-[#F6D3AC] text-xs font-bold text-[#8F5212]">
                          💡 近期數值落在偏高前期（{rawMin}–{rawMax} mg/dL），差一點就能回到 100 以下理想綠區！
                        </div>
                      )}

                      <div className="w-full rounded-2xl bg-[#FFFDFA] border border-[#EBE4D8] p-2">
                        <svg
                          viewBox="0 0 380 225"
                          className="w-full h-56 sm:h-64 select-none"
                        >
                          <defs>
                            <linearGradient id="glucoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop
                                offset="0%"
                                stopColor={hasDanger ? '#D94862' : hasWarning ? '#E08624' : '#7BA23F'}
                                stopOpacity="0.22"
                              />
                              <stop
                                offset="100%"
                                stopColor={hasDanger ? '#D94862' : hasWarning ? '#E08624' : '#7BA23F'}
                                stopOpacity="0.02"
                              />
                            </linearGradient>
                          </defs>

                          {/* Clinical Color Risk Bands */}
                          {bandDangerHigh && (
                            <rect
                              x={plotLeft}
                              y={bandDangerHigh.y}
                              width={plotWidth}
                              height={bandDangerHigh.height}
                              fill="#FDE8E9"
                              opacity="0.7"
                            />
                          )}
                          {bandWarning && (
                            <rect
                              x={plotLeft}
                              y={bandWarning.y}
                              width={plotWidth}
                              height={bandWarning.height}
                              fill="#FFF3D2"
                              opacity="0.65"
                            />
                          )}
                          {bandSafe && (
                            <rect
                              x={plotLeft}
                              y={bandSafe.y}
                              width={plotWidth}
                              height={bandSafe.height}
                              fill="#E2EAC8"
                              opacity="0.6"
                            />
                          )}
                          {bandDangerLow && (
                            <rect
                              x={plotLeft}
                              y={bandDangerLow.y}
                              width={plotWidth}
                              height={bandDangerLow.height}
                              fill="#FDE8E9"
                              opacity="0.75"
                            />
                          )}

                          {/* Top & Bottom Y-Axis Scale Bounds */}
                          <text
                            x={plotLeft - 6}
                            y={plotTop + 4}
                            textAnchor="end"
                            fontSize="10"
                            className="fill-[#8A7968] font-mono font-bold"
                          >
                            {maxG}
                          </text>
                          <text
                            x={plotLeft - 6}
                            y={plotBottom + 3}
                            textAnchor="end"
                            fontSize="10"
                            className="fill-[#8A7968] font-mono font-bold"
                          >
                            {minG}
                          </text>

                          {/* Reference Alert Lines */}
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
                                  strokeWidth="1.25"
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
                                  className="font-mono"
                                >
                                  {r.val}
                                </text>
                              </g>
                            );
                          })}

                          {/* Soft Area Fill Under Curve */}
                          <path d={areaPath} fill="url(#glucoseAreaGrad)" />

                          {/* Risk-Colored Line Segments */}
                          {coords.slice(1).map((c, idx) => {
                            const prev = coords[idx];
                            const segLevel =
                              levelRank(c.st.level) >= levelRank(prev.st.level)
                                ? c.st.level
                                : prev.st.level;
                            const strokeColor = levelColor(segLevel);
                            return (
                              <line
                                key={`seg_${prev.p.id}_${c.p.id}`}
                                x1={prev.cx}
                                y1={prev.cy}
                                x2={c.cx}
                                y2={c.cy}
                                stroke={strokeColor}
                                strokeWidth="3.5"
                                strokeLinecap="round"
                              />
                            );
                          })}

                          {/* Data Points & Value Callouts */}
                          {coords.map(({ p, g, st, cx, cy }) => {
                            const dotColor = levelColor(st.level);
                            const isAlert = st.level === 'danger' || st.level === 'warning';
                            return (
                              <g key={p.id}>
                                {isAlert && (
                                  <circle
                                    cx={cx}
                                    cy={cy}
                                    r="9.5"
                                    fill={dotColor}
                                    opacity="0.2"
                                  />
                                )}
                                <circle
                                  cx={cx}
                                  cy={cy}
                                  r="5.5"
                                  fill={dotColor}
                                  stroke="#FFFFFF"
                                  strokeWidth="2"
                                />
                                <text
                                  x={cx}
                                  y={cy - 11}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="900"
                                  fill={st.level === 'danger' ? '#B84A66' : st.level === 'warning' ? '#A85F18' : '#2F451C'}
                                  className="font-mono"
                                >
                                  {g}
                                </text>
                                <text
                                  x={cx}
                                  y="208"
                                  textAnchor="middle"
                                  fontSize="9.5"
                                  className="font-mono fill-[#7D6B58]"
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
              <div className="p-4 rounded-2xl bg-[#FAF5EE] text-center text-sm text-[#7D6B58]">
                累積 2 筆以上血糖紀錄即可自動繪製趨勢折線圖！
              </div>
            )}

            {/* Export / Import / Sample / Clinic Print Actions */}
            <div className="pt-3 border-t border-[#FAF5EE] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrintLogbook}
                className="min-h-[44px] px-4 text-sm font-black text-white bg-[#E08A9E] hover:bg-[#CE758A] rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>列印回診紀錄表</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLoadSampleSixDays();
                  setImportNotice('✨ 已載入過去 6 天連續範例紀錄！');
                  window.setTimeout(() => setImportNotice(null), 4000);
                }}
                className="min-h-[44px] px-3.5 text-sm font-black text-[#A85F18] bg-[#FFF6EB] hover:bg-[#FCECD8] border border-[#F6D3AC] rounded-xl flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>載入 6 天範例</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                disabled={logs.length === 0}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#5D4E37] bg-[#FAF5EE] hover:bg-[#F3EFE6] border border-[#EBE4D8] rounded-xl flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>備份檔案</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#5D4E37] bg-[#FAF5EE] hover:bg-[#F3EFE6] border border-[#EBE4D8] rounded-xl flex items-center gap-1.5"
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

            {importNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#4B682E] bg-[#E2EAC8]/60 px-3 py-2 rounded-xl">
                {importNotice}
              </div>
            )}
          </div>

          {/* Complete Chronological Paper Booklet List */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-3">
            <h3 className="text-base sm:text-lg font-black text-[#3E3228]">
              📒 完整紙本風格紀錄清單（共 {sortedLogs.length} 筆）
            </h3>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#4B682E] bg-[#E2EAC8]/60 px-3 py-2 rounded-xl">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-[#7D6B58]">
                  手帳本還是空白的喔！快去「今日打卡」寫下第一筆紀錄吧。
                </p>
                <button
                  type="button"
                  onClick={onLoadSampleSixDays}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFF6EB] border-2 border-[#F6D3AC] text-sm font-black text-[#A85F18]"
                >
                  ✨ 載入 6 天範例本本體驗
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

                  return (
                    <div
                      key={log.id}
                      className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#EBE4D8] space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#6B5A4B]">
                          <span className="font-mono">{log.dateStr}</span> {log.timeStr} ·{' '}
                          <span className="text-[#3E3228]">
                            {SLOT_LABELS[log.slot].emoji} {SLOT_LABELS[log.slot].label}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(log)}
                            className="min-w-[36px] min-h-[36px] rounded-lg text-[#7D6B58] hover:text-[#4B682E] hover:bg-white flex items-center justify-center"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(log.id)}
                            className="min-w-[36px] min-h-[36px] rounded-lg text-[#A89885] hover:text-[#B84A66] hover:bg-white flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {log.glucose !== undefined && gEval && (
                          <div className="flex items-baseline gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#EBE4D8]">
                            <span className="text-sm font-bold text-[#6B5A4B]">血糖</span>
                            <span className="font-mono tabular-nums text-lg font-black text-[#3E3228]">
                              {log.glucose}
                            </span>
                            <span className="text-xs font-bold text-[#4B682E]">
                              ({gEval.label})
                            </span>
                          </div>
                        )}
                        {log.systolicBP !== undefined && log.diastolicBP !== undefined && bEval && (
                          <div className="flex items-baseline gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#EBE4D8]">
                            <span className="text-sm font-bold text-[#6B5A4B]">血壓</span>
                            <span className="font-mono tabular-nums text-lg font-black text-[#3E3228]">
                              {log.systolicBP}/{log.diastolicBP}
                            </span>
                            {log.pulse !== undefined && (
                              <span className="text-xs font-mono text-[#7D6B58]">
                                ♥{log.pulse}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {(log.tags.length > 0 || log.note) && (
                        <div className="text-xs sm:text-sm text-[#5D4E37]">
                          {[...log.tags, log.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(log)}
                        className="w-full text-left pt-2 border-t border-[#EBE4D8] text-xs sm:text-sm text-[#4B682E] font-medium flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          💬 {log.aiEncouragement || log.encouragementText}
                        </span>
                        <span className="shrink-0 font-bold underline">看卡片</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= SUB-TAB 3: STAMP CALENDAR & Q-BADGES ================= */}
      {subTab === 'rewards' && (
        <div className="space-y-5">
          {/* Monthly Japanese Stamp Calendar */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-[#3E3228]">
                🗓️ 日系手帳月曆集章本
              </h2>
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
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FAF5EE] border border-[#EBE4D8] flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2.5 font-mono font-black text-sm text-[#3E3228]">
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
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#FAF5EE] border border-[#EBE4D8] flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                <div key={w} className="text-xs font-black text-[#8A7968] py-1">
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
                    className={`h-13 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                      hasLog
                        ? 'bg-[#E2EAC8]/80 border-[#7BA23F] text-[#395023]'
                        : cell.isToday
                        ? 'bg-[#FFF6EB] border-[#E89B51] text-[#3E3228]'
                        : 'bg-[#FAF5EE]/60 border-[#F0E8DA] text-[#8A7968]'
                    }`}
                  >
                    <span className="font-mono text-xs font-bold leading-none">
                      {cell.day}
                    </span>
                    <span className="text-sm leading-none mt-1">
                      {hasLog ? ((cell.count || 0) >= 2 ? '🌸' : '🐾') : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-xs sm:text-sm text-[#7D6B58] flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>🐾 每日 1 筆打卡 · 🌸 每日 2 筆以上（早晚雙打卡）</span>
              <span className="font-bold text-[#4B682E]">
                累計已打卡 {stats.uniqueDays} 天
              </span>
            </div>
          </div>

          {/* Q-Version Badge Collection Wall */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#EADFC9] shadow-xs techo-paper space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#3E3228]">
                  🏆 Ｑ版健康徽章收藏館
                </h2>
                <p className="text-xs sm:text-sm text-[#7D6B58]">
                  每天打卡收集印章，把所有可愛徽章全部點亮吧！
                </p>
              </div>
              <span className="text-sm font-mono font-black text-[#4B682E]">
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
                      backgroundColor: unlocked ? badge.bgTint : '#FAF5EE',
                      borderColor: unlocked ? badge.borderTint : '#EBE4D8',
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-between ${
                      unlocked ? 'shadow-2xs' : 'opacity-65 grayscale'
                    }`}
                  >
                    <div className="text-3xl my-1">{badge.emoji}</div>
                    <div>
                      <div className="text-sm font-black text-[#3E3228] leading-snug">
                        {badge.title}
                      </div>
                      <div className="text-xs text-[#6B5A4B] mt-0.5 leading-snug">
                        {badge.criteriaText}
                      </div>
                    </div>
                    <div
                      className={`mt-2 text-xs font-black flex items-center gap-1 ${
                        unlocked ? 'text-[#4B682E]' : 'text-[#8A7968]'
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
          </div>
        </div>
      )}

      {/* Edit Past Log Entry Modal */}
      <EditLogModal
        entry={editingEntry}
        onSave={(updated) => {
          onUpdateLog(updated);
          setEditingEntry(null);
          setEditNotice(`✅ 已更新 ${updated.dateStr} ${updated.timeStr} 的紀錄！`);
          window.setTimeout(() => setEditNotice(null), 3500);
        }}
        onClose={() => setEditingEntry(null)}
      />
    </div>
  );
};
