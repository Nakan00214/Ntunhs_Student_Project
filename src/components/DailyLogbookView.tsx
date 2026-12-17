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
  Download,
  Upload,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  BookOpen,
  Pencil,
  Droplet,
  HeartPulse,
  Flame,
  CalendarDays,
  AlertTriangle,
  CheckCircle2,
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
  const [showOptionalFields, setShowOptionalFields] = useState(false);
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
      pulse: recordBP && showOptionalFields ? Math.round(pulseVal) : recordBP ? Math.round(pulseVal) : undefined,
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
          setImportNotice('檔案格式不符，請選擇先前匯出的備份檔。');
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
    setImportNotice('已載入過去 6 天範例紀錄，可點底部「紀錄本」查看曲線。');
    window.setTimeout(() => setImportNotice(null), 5000);
  };

  const liveGlucoseEval = evaluateGlucoseStatus(glucoseVal, slot);
  const liveBPEval = evaluateBPStatus(sbpVal, dbpVal);

  const renderStatusPill = (level: 'normal' | 'warning' | 'danger', label: string) => {
    const Icon = level === 'normal' ? CheckCircle2 : AlertTriangle;
    const style =
      level === 'danger'
        ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FCA5A5]'
        : level === 'warning'
        ? 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D]'
        : 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]';
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border-2 whitespace-nowrap shrink-0 ${style}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* ================= SUB-TAB 1: SIMPLIFIED DAILY RECORD ================= */}
      {subTab === 'record' && (
        <div className="space-y-4">
          {/* Compact High-Contrast Streak Banner */}
          <section className="journal-sheet rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] border-2 border-[#166534] flex flex-col items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 text-[#B91C1C]" />
                  <span className="font-clinical text-sm font-black text-[#166534] leading-none">
                    {stats.currentStreak}天
                  </span>
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg font-black text-[#111827] leading-snug">
                    {stats.currentStreak === 0
                      ? '記錄今日血糖血壓'
                      : `已連續打卡第 ${stats.currentStreak} 天`}
                  </h1>
                  <p className="text-xs text-[#4B5563]">
                    今日 <strong className="font-clinical text-[#166534]">{stats.todayCount}</strong> 筆 · 已集{' '}
                    <strong className="font-clinical text-[#92400E]">
                      {stats.unlockedBadgeIds.length}
                    </strong>{' '}
                    枚徽章
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubTab('rewards')}
                className="min-h-[42px] px-3 rounded-xl bg-[#FFFBEB] border-2 border-[#FCD34D] text-[#92400E] text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Award className="w-4 h-4 shrink-0" />
                <span>集章</span>
              </button>
            </div>

            {/* Slim Progress Bar */}
            <div className="mt-3 pt-2.5 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between text-xs font-bold text-[#374151] mb-1">
                <span>下個目標：{nextMilestone} 天</span>
                <span className="font-clinical text-[#166534]">
                  {Math.min(stats.currentStreak, nextMilestone)} / {nextMilestone} 天
                </span>
              </div>
              <div className="w-full h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{
                    width: `${Math.min(100, (stats.currentStreak / nextMilestone) * 100)}%`,
                  }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  className="h-full bg-[#166534] rounded-full"
                />
              </div>
            </div>

            {importNotice && (
              <div className="mt-3 text-xs font-bold text-[#166534] bg-[#DCFCE7] border border-[#86EFAC] px-3 py-2 rounded-xl">
                {importNotice}
              </div>
            )}
          </section>

          {/* Clean Focused Senior Input Form */}
          <form
            onSubmit={handleSubmit}
            className="techo-paper rounded-2xl p-4 sm:p-6 space-y-5"
          >
            {/* 1. Measurement Slot */}
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-2.5">
                <span className="text-base font-black text-[#111827]">1. 量測時段</span>
                <span className="text-xs font-clinical font-bold text-[#4B5563]">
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
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-sm font-bold transition-colors whitespace-nowrap ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'bg-[#166534] text-white border-[#14532D]'
                          : 'bg-white text-[#1F2937] border-[#CBD5E1] hover:bg-[#F8FAF8]'
                      }`}
                    >
                      {info.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Glucose Input (Large 36px Numeral) */}
            <div className="well-inset p-4 rounded-2xl space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={recordGlucose}
                    onChange={(e) => setRecordGlucose(e.target.checked)}
                    className="w-5 h-5 accent-[#166534] rounded shrink-0"
                  />
                  <Droplet className="w-5 h-5 text-[#166534] shrink-0" />
                  <span className="text-base font-black text-[#111827]">
                    血糖 <span className="text-xs font-semibold text-[#4B5563]">mg/dL</span>
                  </span>
                </label>
                {recordGlucose && renderStatusPill(liveGlucoseEval.level, liveGlucoseEval.label)}
              </div>

              {recordGlucose && (
                <div className="space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-2 w-full">
                  {/* Mobile: Full-width giant 36px+ readout so 3-digit numbers never clip */}
                  <div className="sm:order-2 flex-1 sm:flex-none">
                    <input
                      type="number"
                      inputMode="numeric"
                      aria-label="血糖數值"
                      min={30}
                      max={600}
                      value={glucoseVal}
                      onChange={(e) => setGlucoseVal(Number(e.target.value) || 0)}
                      className="w-full sm:w-36 h-16 sm:h-14 px-2 text-center font-clinical text-4xl font-bold text-[#111827] bg-white border-2 border-[#166534] rounded-xl focus:outline-none"
                    />
                  </div>

                  {/* Mobile: 4 big comfortable thumb buttons in a row; Desktop: split left/right */}
                  <div className="grid grid-cols-4 gap-2 sm:contents">
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 5))}
                      className="sm:order-1 h-12 sm:min-w-[52px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#94A3B8] text-sm font-clinical font-black text-[#111827] flex items-center justify-center shrink-0"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      aria-label="減少血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                      className="sm:order-1 h-12 sm:min-w-[52px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#94A3B8] text-[#111827] flex items-center justify-center shrink-0"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="增加血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                      className="sm:order-3 h-12 sm:min-w-[52px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#94A3B8] text-[#111827] flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                      className="sm:order-3 h-12 sm:min-w-[52px] rounded-xl bg-white hover:bg-[#F1F5F9] border-2 border-[#94A3B8] text-sm font-clinical font-black text-[#111827] flex items-center justify-center shrink-0"
                    >
                      +5
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Blood Pressure (Spacious 2-Column Large Inputs) */}
            <div className="well-inset p-4 rounded-2xl space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={recordBP}
                    onChange={(e) => setRecordBP(e.target.checked)}
                    className="w-5 h-5 accent-[#166534] rounded shrink-0"
                  />
                  <HeartPulse className="w-5 h-5 text-[#B91C1C] shrink-0" />
                  <span className="text-base font-black text-[#111827]">
                    血壓 <span className="text-xs font-semibold text-[#4B5563]">mmHg</span>
                  </span>
                </label>
                {recordBP && renderStatusPill(liveBPEval.level, liveBPEval.label)}
              </div>

              {recordBP && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-2.5 rounded-xl border-2 border-[#CBD5E1] text-center min-w-0">
                    <label htmlFor="log-sbp" className="block text-sm font-bold text-[#111827] mb-1">
                      收縮壓（高壓）
                    </label>
                    <input
                      id="log-sbp"
                      type="number"
                      inputMode="numeric"
                      min={60}
                      max={250}
                      value={sbpVal}
                      onChange={(e) => setSbpVal(Number(e.target.value) || 0)}
                      className="w-full min-w-0 h-14 px-1 text-center font-clinical text-3xl sm:text-4xl font-bold text-[#111827] bg-[#F8FAF8] border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#166534]"
                    />
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border-2 border-[#CBD5E1] text-center min-w-0">
                    <label htmlFor="log-dbp" className="block text-sm font-bold text-[#111827] mb-1">
                      舒張壓（低壓）
                    </label>
                    <input
                      id="log-dbp"
                      type="number"
                      inputMode="numeric"
                      min={30}
                      max={160}
                      value={dbpVal}
                      onChange={(e) => setDbpVal(Number(e.target.value) || 0)}
                      className="w-full min-w-0 h-14 px-1 text-center font-clinical text-3xl sm:text-4xl font-bold text-[#111827] bg-[#F8FAF8] border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#166534]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4. Collapsible Optional Drawer (Pulse, Tags, Note) */}
            <div className="rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAF8] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOptionalFields((prev) => !prev)}
                aria-expanded={showOptionalFields}
                className="w-full min-h-[48px] px-4 py-2.5 text-sm font-bold text-[#374151] flex items-center justify-between gap-2"
              >
                <span>＋ 補充脈搏、生活標籤與備註（選填）</span>
                {showOptionalFields ? (
                  <ChevronUp className="w-5 h-5 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 shrink-0" />
                )}
              </button>

              {showOptionalFields && (
                <div className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] space-y-3.5 bg-white">
                  {recordBP && (
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="log-pulse" className="text-sm font-bold text-[#111827]">
                        脈搏（次/分）
                      </label>
                      <input
                        id="log-pulse"
                        type="number"
                        inputMode="numeric"
                        min={35}
                        max={200}
                        value={pulseVal}
                        onChange={(e) => setPulseVal(Number(e.target.value) || 0)}
                        className="w-28 min-h-[46px] px-2 text-center font-clinical text-xl font-bold text-[#111827] bg-[#F8FAF8] border-2 border-[#CBD5E1] rounded-xl"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="text-sm font-bold text-[#111827]">生活小標籤</div>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_LIFE_TAGS.map((tag) => {
                        const active = selectedTags.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleTag(tag)}
                            className={`min-h-[42px] px-3 py-1.5 rounded-xl border-2 text-sm font-bold transition-colors ${
                              active
                                ? 'bg-[#DCFCE7] border-[#166534] text-[#14532D]'
                                : 'bg-[#F8FAF8] border-[#CBD5E1] text-[#374151]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="text"
                    maxLength={100}
                    placeholder="寫一句備註（例：晚餐少飯、散步 20 分鐘）"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 py-2 text-sm bg-[#F8FAF8] border-2 border-[#CBD5E1] rounded-xl text-[#111827] placeholder:text-[#6B7280]"
                  />
                </div>
              )}
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-[#FEF2F2] border-2 border-[#FCA5A5] text-sm font-bold text-[#B91C1C]">
                {formError}
              </div>
            )}

            {/* Primary Giant Senior CTA */}
            <button
              type="submit"
              className="w-full min-h-[60px] px-6 py-3.5 text-lg font-black text-white bg-[#166534] hover:bg-[#14532D] active:scale-[0.99] rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>完成打卡・儲存紀錄</span>
            </button>
          </form>

          {/* Compact Recent Records Preview */}
          {sortedLogs.length > 0 && (
            <section className="techo-paper rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-black text-[#111827] flex items-center gap-1.5">
                  <BookOpen className="w-5 h-5 text-[#166534]" />
                  <span>最近紀錄（共 {sortedLogs.length} 筆）</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setSubTab('history')}
                  className="text-sm font-bold text-[#166534] underline underline-offset-4"
                >
                  看趨勢圖
                </button>
              </div>

              {editNotice && (
                <div className="text-sm font-bold text-[#166534] bg-[#DCFCE7] px-3 py-2 rounded-xl">
                  {editNotice}
                </div>
              )}

              <div className="space-y-2.5">
                {sortedLogs.slice(0, 3).map((item) => {
                  const gEval =
                    item.glucose !== undefined
                      ? evaluateGlucoseStatus(item.glucose, item.slot)
                      : null;
                  return (
                    <article
                      key={item.id}
                      className="p-3.5 rounded-xl well-inset space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-[#374151] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#111827]">
                            {item.dateStr} {item.timeStr}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#CBD5E1]">
                            {SLOT_LABELS[item.slot].short}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            onClick={() => setEditingEntry(item)}
                            className="min-w-[38px] min-h-[38px] rounded-lg bg-white border border-[#CBD5E1] text-[#374151] flex items-center justify-center"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            onClick={() => onDeleteLog(item.id)}
                            className="min-w-[38px] min-h-[38px] rounded-lg bg-white border border-[#CBD5E1] text-[#B91C1C] flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {item.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-[#CBD5E1]">
                            <span className="text-xs font-bold text-[#4B5563]">血糖</span>
                            <span className="font-clinical text-lg font-black text-[#111827]">
                              {item.glucose}
                            </span>
                            <span
                              className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                                gEval.level === 'danger'
                                  ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#FFFBEB] text-[#92400E]'
                                  : 'bg-[#DCFCE7] text-[#166534]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}
                        {item.systolicBP !== undefined && item.diastolicBP !== undefined && (
                          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-[#CBD5E1]">
                            <span className="text-xs font-bold text-[#4B5563]">血壓</span>
                            <span className="font-clinical text-lg font-black text-[#111827]">
                              {item.systolicBP}/{item.diastolicBP}
                            </span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ================= SUB-TAB 2 & 3: LOGBOOK SWITCHER (TRENDS vs BADGES) ================= */}
      {(subTab === 'history' || subTab === 'rewards') && (
        <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border-2 border-[#CBD5E1]">
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`min-h-[46px] px-3 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              subTab === 'history' ? 'bg-[#166534] text-white' : 'text-[#374151]'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span>趨勢與紀錄</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('rewards')}
            className={`min-h-[46px] px-3 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              subTab === 'rewards' ? 'bg-[#166534] text-white' : 'text-[#374151]'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>月曆與徽章</span>
          </button>
        </div>
      )}

      {/* ================= SUB-TAB 2: HIGH-CONTRAST TRENDS & FULL LIST ================= */}
      {subTab === 'history' && (
        <div className="space-y-4">
          <section className="techo-paper rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-[#111827] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#166534]" />
                <span>血糖與血壓趨勢</span>
              </h2>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-xl border border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setTrendRange(7)}
                  className={`min-h-[38px] px-3 text-xs font-bold rounded-lg ${
                    trendRange === 7 ? 'bg-[#166534] text-white' : 'text-[#374151]'
                  }`}
                >
                  近 7 天
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange(30)}
                  className={`min-h-[38px] px-3 text-xs font-bold rounded-lg ${
                    trendRange === 30 ? 'bg-[#166534] text-white' : 'text-[#374151]'
                  }`}
                >
                  近 30 天
                </button>
              </div>
            </div>

            {/* Averages */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl well-inset">
                <div className="text-xs font-bold text-[#4B5563]">近 {trendRange} 天平均血糖</div>
                <div className="font-clinical text-2xl sm:text-3xl font-black text-[#111827] mt-1">
                  {trendSummary.avgG !== null ? (
                    <>
                      {trendSummary.avgG}{' '}
                      <span className="text-xs font-normal text-[#4B5563]">mg/dL</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="p-3.5 rounded-xl well-inset">
                <div className="text-xs font-bold text-[#4B5563]">近 {trendRange} 天平均血壓</div>
                <div className="font-clinical text-2xl sm:text-3xl font-black text-[#111827] mt-1">
                  {trendSummary.avgSbp !== null && trendSummary.avgDbp !== null ? (
                    <>
                      {trendSummary.avgSbp}/{trendSummary.avgDbp}{' '}
                      <span className="text-xs font-normal text-[#4B5563]">mmHg</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>

            {/* Chart Toggle */}
            <div className="inline-flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-xl border border-[#CBD5E1]">
              <button
                type="button"
                onClick={() => setChartMode('glucose')}
                className={`min-h-[40px] px-3.5 text-sm font-bold rounded-lg flex items-center gap-1.5 ${
                  chartMode === 'glucose' ? 'bg-white text-[#111827] shadow-2xs' : 'text-[#4B5563]'
                }`}
              >
                <Droplet className="w-4 h-4 text-[#166534]" />
                <span>血糖曲線</span>
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bp')}
                className={`min-h-[40px] px-3.5 text-sm font-bold rounded-lg flex items-center gap-1.5 ${
                  chartMode === 'bp' ? 'bg-white text-[#111827] shadow-2xs' : 'text-[#4B5563]'
                }`}
              >
                <HeartPulse className="w-4 h-4 text-[#B91C1C]" />
                <span>血壓雙線</span>
              </button>
            </div>

            {/* GLUCOSE AUTO-ZOOM CHART */}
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
                    const toY = (val: number) =>
                      plotBottom - ((Math.min(maxG, Math.max(minG, val)) - minG) / (maxG - minG)) * plotHeight;
                    const clampBand = (low: number, high: number) => {
                      const bLow = Math.max(minG, low);
                      const bHigh = Math.min(maxG, high);
                      if (bHigh <= bLow) return null;
                      return { y: toY(bHigh), height: Math.max(0, toY(bLow) - toY(bHigh)) };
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
                      lvl === 'danger' ? '#B91C1C' : lvl === 'warning' ? '#B45309' : '#166534';
                    const refLines = [
                      { val: 140, color: '#B91C1C', dash: '5 3' },
                      { val: 126, color: '#B91C1C', dash: '3 3' },
                      { val: 100, color: '#B45309', dash: '4 3' },
                      { val: 70, color: '#B91C1C', dash: '4 3' },
                    ].filter((r) => r.val > minG + 4 && r.val < maxG - 4);

                    return (
                      <>
                        {(hasDanger || swing >= 20) && (
                          <div
                            className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-start gap-2 ${
                              hasDanger || swing >= 35
                                ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
                                : 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
                            }`}
                          >
                            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                            <span>
                              血糖高低落差達 {swing} mg/dL（{rawMin} → {rawMax}），波動超過 20，建議留意飲食並回診參考。
                            </span>
                          </div>
                        )}

                        <div className="w-full rounded-xl bg-white border-2 border-[#CBD5E1] p-2">
                          <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                            {bandDangerHigh && (
                              <rect x={plotLeft} y={bandDangerHigh.y} width={plotWidth} height={bandDangerHigh.height} fill="#FEE2E2" />
                            )}
                            {bandWarning && (
                              <rect x={plotLeft} y={bandWarning.y} width={plotWidth} height={bandWarning.height} fill="#FEF3C7" />
                            )}
                            {bandSafe && (
                              <rect x={plotLeft} y={bandSafe.y} width={plotWidth} height={bandSafe.height} fill="#DCFCE7" />
                            )}
                            {bandDangerLow && (
                              <rect x={plotLeft} y={bandDangerLow.y} width={plotWidth} height={bandDangerLow.height} fill="#FEE2E2" />
                            )}

                            <text x={plotLeft - 6} y={plotTop + 4} textAnchor="end" fontSize="11" className="fill-[#374151] font-clinical font-bold">
                              {maxG}
                            </text>
                            <text x={plotLeft - 6} y={plotBottom + 3} textAnchor="end" fontSize="11" className="fill-[#374151] font-clinical font-bold">
                              {minG}
                            </text>

                            {refLines.map((r) => {
                              const ry = toY(r.val);
                              return (
                                <g key={r.val}>
                                  <line x1={plotLeft} y1={ry} x2={plotRight} y2={ry} stroke={r.color} strokeWidth="1.4" strokeDasharray={r.dash} />
                                  <text x={plotLeft - 6} y={ry + 3.5} textAnchor="end" fontSize="10" fontWeight="bold" fill={r.color} className="font-clinical">
                                    {r.val}
                                  </text>
                                </g>
                              );
                            })}

                            {coords.slice(1).map((c, idx) => {
                              const prev = coords[idx];
                              const segLevel =
                                levelRank(c.st.level) >= levelRank(prev.st.level) ? c.st.level : prev.st.level;
                              return (
                                <line
                                  key={`seg_${prev.p.id}_${c.p.id}`}
                                  x1={prev.cx}
                                  y1={prev.cy}
                                  x2={c.cx}
                                  y2={c.cy}
                                  stroke={levelColor(segLevel)}
                                  strokeWidth="4"
                                  strokeLinecap="round"
                                />
                              );
                            })}

                            {coords.map(({ p, g, st, cx, cy }) => {
                              const dotColor = levelColor(st.level);
                              return (
                                <g key={p.id}>
                                  {st.level === 'danger' ? (
                                    <rect
                                      x={cx - 5.5}
                                      y={cy - 5.5}
                                      width="11"
                                      height="11"
                                      transform={`rotate(45 ${cx} ${cy})`}
                                      fill={dotColor}
                                      stroke="#FFFFFF"
                                      strokeWidth="2"
                                    />
                                  ) : (
                                    <circle cx={cx} cy={cy} r="6" fill={dotColor} stroke="#FFFFFF" strokeWidth="2" />
                                  )}
                                  <text x={cx} y={cy - 11} textAnchor="middle" fontSize="12" fontWeight="800" fill={dotColor} className="font-clinical">
                                    {g}
                                  </text>
                                  <text x={cx} y="209" textAnchor="middle" fontSize="10" className="font-clinical fill-[#374151] font-bold">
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
                <div className="p-5 rounded-xl well-inset text-center text-sm text-[#4B5563]">
                  累積 2 筆以上血糖紀錄即可自動繪製折線圖。
                </div>
              ))}

            {/* BLOOD PRESSURE DUAL-LINE CHART */}
            {chartMode === 'bp' &&
              (trendSummary.bLogs.length >= 2 ? (
                <div className="w-full rounded-xl bg-white border-2 border-[#CBD5E1] p-2">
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
                      <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                        {[
                          { val: 130, color: '#B91C1C', label: '130' },
                          { val: 80, color: '#166534', label: '80' },
                        ]
                          .filter((r) => r.val > minBP && r.val < maxBP)
                          .map((r) => (
                            <g key={r.val}>
                              <line x1={plotLeft} y1={toY(r.val)} x2={plotRight} y2={toY(r.val)} stroke={r.color} strokeWidth="1.3" strokeDasharray="4 3" />
                              <text x={plotLeft - 6} y={toY(r.val) + 3.5} textAnchor="end" fontSize="10" fontWeight="bold" fill={r.color} className="font-clinical">
                                {r.label}
                              </text>
                            </g>
                          ))}

                        <polyline fill="none" stroke="#B91C1C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={sbpLine} />
                        <polyline fill="none" stroke="#166534" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" strokeLinejoin="round" points={dbpLine} />

                        {pts.map((p, i) => {
                          const cx = plotLeft + 14 + i * stepX;
                          const cyS = toY(p.systolicBP || 120);
                          const cyD = toY(p.diastolicBP || 80);
                          return (
                            <g key={p.id}>
                              <circle cx={cx} cy={cyS} r="5.2" fill="#B91C1C" stroke="#FFF" strokeWidth="2" />
                              <text x={cx} y={cyS - 9} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#991B1B" className="font-clinical">
                                {p.systolicBP}
                              </text>
                              <circle cx={cx} cy={cyD} r="5" fill="#166534" stroke="#FFF" strokeWidth="2" />
                              <text x={cx} y={cyD + 15} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#166534" className="font-clinical">
                                {p.diastolicBP}
                              </text>
                              <text x={cx} y="212" textAnchor="middle" fontSize="10" className="font-clinical fill-[#374151] font-bold">
                                {p.dateStr.slice(5)}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    );
                  })()}
                </div>
              ) : (
                <div className="p-5 rounded-xl well-inset text-center text-sm text-[#4B5563]">
                  累積 2 筆以上血壓紀錄即可自動繪製雙線趨勢圖。
                </div>
              ))}

            {/* Action Bar */}
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrintLogbook}
                className="min-h-[46px] px-4 text-sm font-bold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-xl flex items-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                <span>匯出 MD 回診表</span>
              </button>
              <button
                type="button"
                onClick={triggerLoadSample}
                className="min-h-[46px] px-3.5 text-sm font-bold text-[#92400E] bg-[#FFFBEB] border-2 border-[#FCD34D] rounded-xl flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>載入 6 天範例</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                disabled={logs.length === 0}
                className="min-h-[46px] px-3.5 text-sm font-bold text-[#1F2937] bg-white border-2 border-[#CBD5E1] rounded-xl flex items-center gap-1.5 disabled:opacity-45"
              >
                <Download className="w-4 h-4" />
                <span>備份</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[46px] px-3.5 text-sm font-bold text-[#1F2937] bg-white border-2 border-[#CBD5E1] rounded-xl flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>匯入</span>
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

          {/* Complete Chronological List */}
          <section className="techo-paper rounded-2xl p-4 sm:p-6 space-y-3.5">
            <h3 className="text-lg font-black text-[#111827] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#166534]" />
              <span>完整紀錄清單（共 {sortedLogs.length} 筆）</span>
            </h3>

            {editNotice && (
              <div className="text-sm font-bold text-[#166534] bg-[#DCFCE7] px-3 py-2 rounded-xl">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-[#4B5563]">還沒有紀錄，點下方可先載入範例體驗。</p>
                <button
                  type="button"
                  onClick={triggerLoadSample}
                  className="min-h-[46px] px-4 py-2 rounded-xl bg-[#FFFBEB] border-2 border-[#FCD34D] text-sm font-bold text-[#92400E] inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>載入 6 天範例</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {sortedLogs.map((log) => {
                  const gEval =
                    log.glucose !== undefined ? evaluateGlucoseStatus(log.glucose, log.slot) : null;
                  return (
                    <article key={log.id} className="p-4 rounded-xl well-inset space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#374151] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#111827]">
                            {log.dateStr} {log.timeStr}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-[#CBD5E1]">
                            {SLOT_LABELS[log.slot].label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            onClick={() => setEditingEntry(log)}
                            className="min-w-[40px] min-h-[40px] rounded-lg bg-white border border-[#CBD5E1] text-[#1F2937] flex items-center justify-center"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            onClick={() => onDeleteLog(log.id)}
                            className="min-w-[40px] min-h-[40px] rounded-lg bg-white border border-[#CBD5E1] text-[#B91C1C] flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {log.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#CBD5E1]">
                            <span className="text-xs font-bold text-[#4B5563]">血糖</span>
                            <span className="font-clinical text-xl font-black text-[#111827]">
                              {log.glucose}
                            </span>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded ${
                                gEval.level === 'danger'
                                  ? 'bg-[#FEF2F2] text-[#B91C1C]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#FFFBEB] text-[#92400E]'
                                  : 'bg-[#DCFCE7] text-[#166534]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}
                        {log.systolicBP !== undefined && log.diastolicBP !== undefined && (
                          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#CBD5E1]">
                            <span className="text-xs font-bold text-[#4B5563]">血壓</span>
                            <span className="font-clinical text-xl font-black text-[#111827]">
                              {log.systolicBP}/{log.diastolicBP}
                            </span>
                            {log.pulse !== undefined && (
                              <span className="text-xs font-clinical text-[#4B5563]">
                                脈搏 {log.pulse}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {(log.tags.length > 0 || log.note) && (
                        <div className="text-xs sm:text-sm text-[#374151]">
                          {[...log.tags, log.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(log)}
                        className="w-full text-left pt-2 border-t border-[#E2E8F0] text-xs sm:text-sm text-[#166534] font-bold flex items-center justify-between gap-2"
                      >
                        <span className="truncate flex items-center gap-1.5">
                          <MessageCircleHeart className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {log.aiEncouragement || log.encouragementText}
                          </span>
                        </span>
                        <span className="shrink-0 underline">看鼓勵</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= SUB-TAB 3: STAMP CALENDAR & BADGES ================= */}
      {subTab === 'rewards' && (
        <div className="space-y-4">
          <section className="techo-paper rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black text-[#111827] flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#166534]" />
                <span>打卡月曆集章本</span>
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
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-white border-2 border-[#CBD5E1] text-[#111827] flex items-center justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="px-2 font-clinical font-bold text-sm text-[#111827]">
                  {calendarMonth.year}/{String(calendarMonth.month + 1).padStart(2, '0')}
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
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-white border-2 border-[#CBD5E1] text-[#111827] flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                <div key={w} className="text-xs font-bold text-[#4B5563] py-1">
                  {w}
                </div>
              ))}
              {calendarDays.map((cell, idx) => {
                if (cell.day === null) return <div key={`empty_${idx}`} className="h-12" />;
                const hasLog = (cell.count || 0) > 0;
                return (
                  <div
                    key={cell.dateStr}
                    className={`h-13 rounded-xl border-2 flex flex-col items-center justify-center ${
                      hasLog
                        ? 'bg-[#DCFCE7] border-[#166534] text-[#14532D]'
                        : cell.isToday
                        ? 'bg-[#FFFBEB] border-[#D97706] text-[#111827]'
                        : 'bg-[#F8FAF8] border-[#E2E8F0] text-[#6B7280]'
                    }`}
                  >
                    <span className="font-clinical text-xs font-bold leading-none">{cell.day}</span>
                    <span className="text-sm leading-none mt-1">
                      {hasLog ? ((cell.count || 0) >= 2 ? '🌸' : '✓') : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-xs sm:text-sm text-[#374151] flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>✓ 每日 1 筆 · 🌸 每日 2 筆以上</span>
              <span className="font-bold text-[#166534]">累計已打卡 {stats.uniqueDays} 天</span>
            </div>
          </section>

          {/* Badge Collection Wall */}
          <section className="techo-paper rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black text-[#111827] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#B45309]" />
                <span>健康集章徽章</span>
              </h2>
              <span className="text-sm font-clinical font-bold text-[#166534] bg-[#DCFCE7] px-3 py-1 rounded-full">
                {stats.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = stats.unlockedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3.5 rounded-xl border-2 text-center flex flex-col items-center justify-between ${
                      unlocked
                        ? 'bg-[#F0FDF4] border-[#166534]'
                        : 'bg-[#F8FAF8] border-[#E2E8F0] opacity-55 grayscale'
                    }`}
                  >
                    <div className="text-3xl my-1">{badge.emoji}</div>
                    <div>
                      <div className="text-sm font-bold text-[#111827] leading-snug">
                        {badge.title}
                      </div>
                      <div className="text-xs text-[#4B5563] mt-0.5 leading-snug">
                        {badge.criteriaText}
                      </div>
                    </div>
                    <div
                      className={`mt-2 text-xs font-bold flex items-center gap-1 ${
                        unlocked ? 'text-[#166534]' : 'text-[#6B7280]'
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
