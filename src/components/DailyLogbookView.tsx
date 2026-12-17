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
  Shield,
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

function getHeroRankTitle(streak: number, total: number): string {
  if (streak >= 30 || total >= 40) return '星光健康大賢者';
  if (streak >= 14 || total >= 20) return '白銀控糖聖騎士';
  if (streak >= 7 || total >= 10) return '赤焰自律巡林客';
  if (streak >= 3 || total >= 4) return '青銅勇者見習生';
  return '新手冒險者';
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

  // History filter, chart toggle & Calendar month navigation
  const [trendRange, setTrendRange] = useState<7 | 30>(7);
  const [chartMode, setChartMode] = useState<'glucose' | 'bp'>('glucose');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const heroLevel = 1 + logs.length;
  const heroRank = getHeroRankTitle(stats.currentStreak, logs.length);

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
          setImportNotice('檔案格式不符，請選擇先前匯出的冒險存檔 JSON。');
          return;
        }
        const valid: DailyLogEntry[] = arr.filter(
          (x) => x && typeof x.id === 'string' && typeof x.dateStr === 'string'
        );
        onImportLogs(valid);
        setImportNotice(`存檔讀取成功！已匯入 ${valid.length} 筆冒險紀錄。`);
      } catch {
        setImportNotice('讀取存檔失敗，請確認檔案未損毀。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const triggerLoadSample = () => {
    onLoadSampleSixDays();
    setImportNotice('已載入過去 6 天連續冒險紀錄！可前往「紀錄本」檢視波動戰圖，或完成今日委託解鎖 7 天徽章。');
    window.setTimeout(() => setImportNotice(null), 5000);
  };

  const liveGlucoseEval = evaluateGlucoseStatus(glucoseVal, slot);
  const liveBPEval = evaluateBPStatus(sbpVal, dbpVal);

  const renderStatusPill = (level: 'normal' | 'warning' | 'danger', label: string) => {
    const Icon = level === 'normal' ? CheckCircle2 : AlertTriangle;
    const style =
      level === 'danger'
        ? 'bg-[#6B1D3B] text-[#FF8FA3] border-[#FF6B8B]'
        : level === 'warning'
        ? 'bg-[#664512] text-[#FFE08A] border-[#FFD859]'
        : 'bg-[#145941] text-[#6CF0AD] border-[#44F09A]';
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-md border whitespace-nowrap shrink-0 ${style}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-5">
      {/* ================= HERO STATUS WINDOW (16-Bit JRPG Focal Card) ================= */}
      <section className="journal-sheet rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Sunny Gold 16-Bit Level Crest Shield */}
            <motion.div
              key={`${heroLevel}_${stats.currentStreak}`}
              initial={{ scale: 0.9, y: -4 }}
              animate={{ scale: 1, y: 0 }}
              className="hanko-seal w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-lg flex flex-col items-center justify-center shrink-0"
            >
              <span className="font-pixel text-[10px] text-[#592C00] leading-none font-bold">
                LV.{heroLevel}
              </span>
              <span className="font-clinical text-base sm:text-lg font-bold text-[#2B1500] leading-tight mt-0.5 flex items-center gap-0.5">
                <Flame className="w-3.5 h-3.5 text-[#C7240E] shrink-0" />
                {stats.currentStreak}天
              </span>
            </motion.div>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD859] mb-0.5">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>稱號：{heroRank}</span>
              </div>
              <h1 className="font-editorial text-lg sm:text-xl font-bold text-[#FFF7DF] leading-snug">
                {stats.currentStreak === 0
                  ? '開啟今日健康冒險日誌'
                  : `已連續完成委託第 ${stats.currentStreak} 天`}
              </h1>
              <p className="text-xs sm:text-sm text-[#E8F0FF] mt-0.5">
                今日委託{' '}
                <strong className="font-clinical text-[#44F09A]">{stats.todayCount}</strong> 筆 ·
                已收集{' '}
                <strong className="font-clinical text-[#FFD859]">
                  {stats.unlockedBadgeIds.length}
                </strong>{' '}
                / {BADGE_DEFINITIONS.length} 枚勳章
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerLoadSample}
            className="min-h-[42px] px-3.5 py-2 rounded-md rpg-btn-gold text-xs sm:text-sm font-bold transition-all active:translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>載入 6 天範例</span>
          </button>
        </div>

        {/* RPG Vitals Gauges: MP (Glucose) & HP (Blood Pressure) */}
        {(latestGlucoseLog || latestBPLog) && (
          <div className="mt-4 pt-3.5 border-t-2 border-[#4A6BD4] grid grid-cols-2 gap-2.5">
            <div className="rounded-lg well-inset px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#C2D3FA]">
                <span className="flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5 text-[#6CE4FF]" />
                  <span>最近血糖</span>
                </span>
                <span className="font-pixel text-[10px] text-[#6CE4FF]">MP</span>
              </div>
              <div className="font-clinical text-xl sm:text-2xl font-bold text-[#FFF7DF] mt-0.5">
                {latestGlucoseLog?.glucose !== undefined ? (
                  <>
                    {latestGlucoseLog.glucose}{' '}
                    <span className="text-xs font-normal text-[#C2D3FA]">mg/dL</span>
                  </>
                ) : (
                  '—'
                )}
              </div>
              <div className="mt-1.5 h-2 w-full bg-[#132152] rounded-xs overflow-hidden border border-[#4869CF]">
                <div
                  className="h-full rpg-bar-mp transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(22, ((latestGlucoseLog?.glucose || 100) / 180) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-lg well-inset px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[#C2D3FA]">
                <span className="flex items-center gap-1">
                  <HeartPulse className="w-3.5 h-3.5 text-[#FF6B8B]" />
                  <span>最近血壓</span>
                </span>
                <span className="font-pixel text-[10px] text-[#FF6B8B]">HP</span>
              </div>
              <div className="font-clinical text-xl sm:text-2xl font-bold text-[#FFF7DF] mt-0.5">
                {latestBPLog ? (
                  <>
                    {latestBPLog.systolicBP}/{latestBPLog.diastolicBP}{' '}
                    <span className="text-xs font-normal text-[#C2D3FA]">mmHg</span>
                  </>
                ) : (
                  '—'
                )}
              </div>
              <div className="mt-1.5 h-2 w-full bg-[#132152] rounded-xs overflow-hidden border border-[#4869CF]">
                <div
                  className="h-full rpg-bar-hp transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(25, ((latestBPLog?.systolicBP || 120) / 170) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {importNotice && (
          <div className="mt-3.5 text-xs sm:text-sm font-bold text-[#6CF0AD] bg-[#145941] border-2 border-[#44F09A] px-3.5 py-2.5 rounded-lg">
            {importNotice}
          </div>
        )}

        {/* Segmented RPG EXP Progress Bar */}
        <div className="mt-4 pt-3 border-t-2 border-[#4A6BD4]">
          <div className="flex items-center justify-between text-xs font-bold text-[#E8F0FF] mb-1.5">
            <span className="flex items-center gap-1.5">
              <span className="font-pixel text-[11px] text-[#FFD859]">EXP</span>
              <span>下個公會里程碑（{nextMilestone} 天）</span>
            </span>
            <span className="font-clinical text-[#44F09A]">
              {Math.min(stats.currentStreak, nextMilestone)} / {nextMilestone} 天
            </span>
          </div>
          <div className="w-full h-3.5 bg-[#16265E] rounded-xs border-2 border-[#5A7EE8] overflow-hidden p-[1px]">
            <motion.div
              initial={false}
              animate={{
                width: `${Math.min(100, (stats.currentStreak / nextMilestone) * 100)}%`,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              className="h-full rpg-bar-exp"
            />
          </div>
        </div>
      </section>

      {/* Sub-Navigation JRPG Command Bar */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#192B69] p-1.5 rounded-lg border-2 border-[#6185ED] shadow-[3px_3px_0_#121D4A]">
        <button
          type="button"
          onClick={() => setSubTab('record')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'record'
              ? 'bg-[#3A5BC4] text-[#FFF7DF] border-2 border-[#FFD859] shadow-[2px_2px_0_#121D4A]'
              : 'text-[#C2D3FA] hover:text-[#FFF7DF] hover:bg-[#29449C]'
          }`}
        >
          <PenLine className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#44F09A] shrink-0" />
          <span>今日打卡</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('history')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'history'
              ? 'bg-[#3A5BC4] text-[#FFF7DF] border-2 border-[#FFD859] shadow-[2px_2px_0_#121D4A]'
              : 'text-[#C2D3FA] hover:text-[#FFF7DF] hover:bg-[#29449C]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6CE4FF] shrink-0" />
          <span>紀錄本{logs.length > 0 ? ` (${logs.length})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('rewards')}
          className={`min-h-[44px] px-2 text-xs sm:text-sm font-bold rounded-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
            subTab === 'rewards'
              ? 'bg-[#3A5BC4] text-[#FFF7DF] border-2 border-[#FFD859] shadow-[2px_2px_0_#121D4A]'
              : 'text-[#C2D3FA] hover:text-[#FFF7DF] hover:bg-[#29449C]'
          }`}
        >
          <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFD859] shrink-0" />
          <span>集章徽章</span>
        </button>
      </div>

      {/* ================= SUB-TAB 1: DAILY GUILD QUEST FORM ================= */}
      {subTab === 'record' && (
        <div className="space-y-5">
          <form
            onSubmit={handleSubmit}
            className="techo-paper rounded-xl p-4 sm:p-6 space-y-5 sm:space-y-6"
          >
            {/* Step 1: Measurement Slot */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <label className="font-editorial text-sm sm:text-base font-bold text-[#FFD859] flex items-center gap-1.5">
                  <span className="rpg-cursor text-[#44F09A]">▶</span>
                  <span>1. 選擇冒險量測時段</span>
                </label>
                <span className="text-xs font-clinical text-[#C2D3FA]">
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
                      className={`min-h-[46px] px-2.5 sm:px-3 py-2 rounded-md border-2 text-sm font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        active
                          ? 'rpg-btn-emerald text-white'
                          : 'bg-[#243C8C] text-[#E8F0FF] border-[#5B7EE6] hover:bg-[#3354BD] hover:border-[#8CADFF]'
                      }`}
                    >
                      <SlotIcon className="w-4 h-4 shrink-0" />
                      <span>{info.short}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs sm:text-sm text-[#C2D3FA] mt-2">
                {SLOT_LABELS[slot].hint}
              </p>
            </div>

            {/* Step 2: Glucose Input Well */}
            <div className="well-inset p-3.5 sm:p-5 rounded-lg space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordGlucose}
                    onChange={(e) => setRecordGlucose(e.target.checked)}
                    className="w-5 h-5 accent-[#44F09A] rounded shrink-0"
                  />
                  <span className="w-7 h-7 rounded-md bg-[#132944] border border-[#6CE4FF]/60 text-[#6CE4FF] flex items-center justify-center shrink-0">
                    <Droplet className="w-4 h-4" />
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#FFF7DF] leading-snug">
                    記錄血糖{' '}
                    <span className="text-xs font-clinical font-normal text-[#C2D3FA] whitespace-nowrap">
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
                      className="h-11 sm:min-w-[46px] sm:px-2.5 rounded-md bg-[#3354BD] hover:bg-[#4268DE] border-2 border-[#789CFA] text-xs sm:text-sm font-clinical font-bold text-[#FFF7DF] active:translate-y-0.5 transition-all flex items-center justify-center shrink-0 shadow-[2px_2px_0_#121D4A]"
                    >
                      -5
                    </button>
                    <button
                      type="button"
                      aria-label="減少血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                      className="h-11 sm:min-w-[46px] rounded-md bg-[#3354BD] hover:bg-[#4268DE] border-2 border-[#789CFA] text-[#FFF7DF] active:translate-y-0.5 transition-all flex items-center justify-center shrink-0 shadow-[2px_2px_0_#121D4A]"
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
                      className="w-full min-w-0 sm:w-32 h-12 px-1 text-center font-clinical text-2xl sm:text-3xl font-bold text-[#FFE599] bg-[#15255C] border-2 border-[#FFD859] rounded-md focus:outline-none focus:border-[#44F09A] transition-colors"
                    />

                    <button
                      type="button"
                      aria-label="增加血糖 1"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                      className="h-11 sm:min-w-[46px] rounded-md bg-[#3354BD] hover:bg-[#4268DE] border-2 border-[#789CFA] text-[#FFF7DF] active:translate-y-0.5 transition-all flex items-center justify-center shrink-0 shadow-[2px_2px_0_#121D4A]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                      className="h-11 sm:min-w-[46px] sm:px-2.5 rounded-md bg-[#3354BD] hover:bg-[#4268DE] border-2 border-[#789CFA] text-xs sm:text-sm font-clinical font-bold text-[#FFF7DF] active:translate-y-0.5 transition-all flex items-center justify-center shrink-0 shadow-[2px_2px_0_#121D4A]"
                    >
                      +5
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8F0FF] leading-relaxed">
                    {liveGlucoseEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 3: Blood Pressure & Pulse Input Well */}
            <div className="well-inset p-3.5 sm:p-5 rounded-lg space-y-3 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer min-h-[36px] min-w-0">
                  <input
                    type="checkbox"
                    checked={recordBP}
                    onChange={(e) => setRecordBP(e.target.checked)}
                    className="w-5 h-5 accent-[#44F09A] rounded shrink-0"
                  />
                  <span className="w-7 h-7 rounded-md bg-[#6B1D3B] border border-[#FF6B8B]/70 text-[#FF6B8B] flex items-center justify-center shrink-0">
                    <HeartPulse className="w-4 h-4" />
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#FFF7DF] leading-snug">
                    記錄血壓與脈搏{' '}
                    <span className="text-xs font-clinical font-normal text-[#C2D3FA] whitespace-nowrap">
                      mmHg
                    </span>
                  </span>
                </label>
                {recordBP && renderStatusPill(liveBPEval.level, liveBPEval.label)}
              </div>

              {recordBP && (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                    <div className="bg-[#29449C] p-2 sm:p-2.5 rounded-md border-2 border-[#5B7EE6] text-center min-w-0">
                      <label htmlFor="log-sbp" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#FFF7DF] block whitespace-nowrap">
                          收縮壓
                        </span>
                        <span className="text-[11px] font-medium text-[#C2D3FA] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#FF8FA3] bg-[#15255C] border border-[#7095FA] rounded-md focus:outline-none focus:border-[#FF6B8B]"
                      />
                    </div>

                    <div className="bg-[#29449C] p-2 sm:p-2.5 rounded-md border-2 border-[#5B7EE6] text-center min-w-0">
                      <label htmlFor="log-dbp" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#FFF7DF] block whitespace-nowrap">
                          舒張壓
                        </span>
                        <span className="text-[11px] font-medium text-[#C2D3FA] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#6CE4FF] bg-[#15255C] border border-[#7095FA] rounded-md focus:outline-none focus:border-[#6CE4FF]"
                      />
                    </div>

                    <div className="bg-[#29449C] p-2 sm:p-2.5 rounded-md border-2 border-[#5B7EE6] text-center min-w-0">
                      <label htmlFor="log-pulse" className="block mb-1.5 leading-tight">
                        <span className="text-xs sm:text-sm font-bold text-[#FFF7DF] block whitespace-nowrap">
                          脈搏
                        </span>
                        <span className="text-[11px] font-medium text-[#C2D3FA] block whitespace-nowrap">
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
                        className="w-full min-w-0 min-h-[44px] px-1 text-center font-clinical text-lg sm:text-2xl font-bold text-[#6CF0AD] bg-[#15255C] border border-[#7095FA] rounded-md focus:outline-none focus:border-[#44F09A]"
                      />
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8F0FF] leading-relaxed">
                    {liveBPEval.tip}
                  </p>
                </>
              )}
            </div>

            {/* Step 4: Life Tags & Note */}
            <div className="space-y-2.5">
              <div className="text-xs sm:text-sm font-bold text-[#E8F0FF]">
                裝備 Buff 狀態標籤（選填）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LIFE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`min-h-[38px] px-3 py-1 rounded-md border-2 text-xs sm:text-sm font-bold transition-all ${
                        active
                          ? 'bg-[#145941] border-[#44F09A] text-[#6CF0AD]'
                          : 'bg-[#243C8C] border-[#5B7EE6] text-[#E8F0FF] hover:border-[#8CADFF]'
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
                placeholder="寫一句今日冒險筆記（例：晚餐少飯＋散步 20 分鐘）…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-[#1A2C6B] border-2 border-[#5B7EE6] rounded-md text-[#FFF7DF] placeholder:text-[#A8BCF0] focus:outline-none focus:border-[#FFD859]"
              />
            </div>

            {formError && (
              <div className="p-3 rounded-md bg-[#6B1D3B] border-2 border-[#FF6B8B] text-xs sm:text-sm font-bold text-[#FF9FB0]">
                {formError}
              </div>
            )}

            {/* Primary RPG Quest Complete CTA */}
            <button
              type="submit"
              className="w-full min-h-[54px] px-6 py-3.5 text-base font-editorial font-bold text-white rpg-btn-emerald rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>蓋上今日印章・儲存紀錄（+EXP）</span>
            </button>
          </form>

          {/* Live RPG Adventure Log Preview */}
          <section className="techo-paper rounded-xl p-4 sm:p-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-[#6CE4FF]" />
                <h2 className="font-editorial text-base font-bold text-[#FFF7DF]">
                  我的血糖血壓冒險紀錄本
                </h2>
                {sortedLogs.length > 0 && (
                  <span className="text-xs font-clinical font-bold text-[#FFE599] bg-[#6B4913] border border-[#FFD859] px-2 py-0.5 rounded-sm">
                    {sortedLogs.length} 筆
                  </span>
                )}
              </div>
              {sortedLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSubTab('history')}
                  className="text-xs sm:text-sm font-bold text-[#6CE4FF] hover:text-[#9BE8FF] flex items-center gap-1"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>看趨勢與全部</span>
                </button>
              )}
            </div>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#6CF0AD] bg-[#145941] border border-[#44F09A] px-3 py-2 rounded-md">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="p-5 rounded-lg bg-[#1E3278] border-2 border-dashed border-[#658AF2] text-center space-y-3">
                <p className="text-xs sm:text-sm text-[#E8F0FF]">
                  填好上方數值並按下「蓋上今日印章」，紀錄就會立刻寫進冒險日誌並累積經驗值！
                </p>
                <button
                  type="button"
                  onClick={triggerLoadSample}
                  className="min-h-[42px] px-4 py-2 rounded-md rpg-btn-gold text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>先載入 6 天範例體驗</span>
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
                      className="p-3.5 rounded-lg well-inset space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#C2D3FA] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#FFF7DF]">
                            {item.dateStr} {item.timeStr}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#3354BD] border border-[#6B90F5] text-[#E8F0FF] text-xs">
                            <SlotIcon className="w-3 h-3 text-[#44F09A]" />
                            {SLOT_LABELS[item.slot].short}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(item)}
                            className="min-w-[34px] min-h-[34px] rounded-md text-[#C2D3FA] hover:text-[#FFD859] hover:bg-[#3354BD] flex items-center justify-center transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(item.id)}
                            className="min-w-[34px] min-h-[34px] rounded-md text-[#C2D3FA] hover:text-[#FF6B8B] hover:bg-[#3354BD] flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {item.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-[#29449C] px-3 py-1.5 rounded-md border border-[#5B7EE6]">
                            <Droplet className="w-3.5 h-3.5 text-[#6CE4FF]" />
                            <span className="text-xs font-bold text-[#C2D3FA]">血糖</span>
                            <span className="font-clinical text-base font-bold text-[#FFF7DF]">
                              {item.glucose}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-1.5 py-0.5 rounded-sm whitespace-nowrap ${
                                gEval.level === 'danger'
                                  ? 'bg-[#6B1D3B] text-[#FF8FA3]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#664512] text-[#FFE08A]'
                                  : 'bg-[#145941] text-[#6CF0AD]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}

                        {item.systolicBP !== undefined &&
                          item.diastolicBP !== undefined &&
                          bEval && (
                            <div className="flex items-center gap-1.5 bg-[#29449C] px-3 py-1.5 rounded-md border border-[#5B7EE6]">
                              <HeartPulse className="w-3.5 h-3.5 text-[#FF6B8B]" />
                              <span className="text-xs font-bold text-[#C2D3FA]">血壓</span>
                              <span className="font-clinical text-base font-bold text-[#FFF7DF]">
                                {item.systolicBP}/{item.diastolicBP}
                              </span>
                              {item.pulse !== undefined && (
                                <span className="text-xs font-clinical text-[#C2D3FA]">
                                  {item.pulse} bpm
                                </span>
                              )}
                            </div>
                          )}
                      </div>

                      {(item.tags.length > 0 || item.note) && (
                        <div className="text-xs text-[#E8F0FF]">
                          {[...item.tags, item.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(item)}
                        className="w-full text-left pt-2 border-t border-[#4465C9] text-xs text-[#6CF0AD] font-medium flex items-center justify-between gap-2 hover:text-[#A4F8CF]"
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
                    className="w-full min-h-[42px] rounded-md bg-[#2D4AA8] hover:bg-[#3B5FD1] border-2 border-[#6B90F5] text-xs sm:text-sm font-bold text-[#6CE4FF]"
                  >
                    查看全部 {sortedLogs.length} 筆紀錄與趨勢戰圖
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= SUB-TAB 2: DUNGEON TREND MAP & QUEST HISTORY ================= */}
      {subTab === 'history' && (
        <div className="space-y-5">
          <section className="techo-paper rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#44F09A]" />
                <h2 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF]">
                  血糖與血壓趨勢分析
                </h2>
              </div>
              <div className="flex items-center gap-1 bg-[#192B69] p-1 rounded-md border-2 border-[#6185ED]">
                <button
                  type="button"
                  onClick={() => setTrendRange(7)}
                  className={`min-h-[36px] px-3 text-xs sm:text-sm font-bold rounded-sm transition-colors ${
                    trendRange === 7 ? 'bg-[#1DB86E] text-white' : 'text-[#C2D3FA]'
                  }`}
                >
                  近 7 天
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange(30)}
                  className={`min-h-[36px] px-3 text-xs sm:text-sm font-bold rounded-sm transition-colors ${
                    trendRange === 30 ? 'bg-[#1DB86E] text-white' : 'text-[#C2D3FA]'
                  }`}
                >
                  近 30 天
                </button>
              </div>
            </div>

            {/* Averages Summary */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg well-inset">
                <div className="text-xs font-bold text-[#C2D3FA] flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5 text-[#6CE4FF]" />
                  <span>近 {trendRange} 天平均血糖</span>
                </div>
                <div className="font-clinical text-2xl sm:text-3xl font-bold text-[#FFF7DF] mt-1">
                  {trendSummary.avgG !== null ? (
                    <>
                      {trendSummary.avgG}{' '}
                      <span className="text-xs font-normal text-[#C2D3FA]">mg/dL</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="p-3.5 rounded-lg well-inset">
                <div className="text-xs font-bold text-[#C2D3FA] flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-[#FF6B8B]" />
                  <span>近 {trendRange} 天平均血壓</span>
                </div>
                <div className="font-clinical text-2xl sm:text-3xl font-bold text-[#FFF7DF] mt-1">
                  {trendSummary.avgSbp !== null && trendSummary.avgDbp !== null ? (
                    <>
                      {trendSummary.avgSbp}/{trendSummary.avgDbp}{' '}
                      <span className="text-xs font-normal text-[#C2D3FA]">mmHg</span>
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>

            {/* Chart Mode Toggle: Glucose vs Blood Pressure */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="inline-flex items-center gap-1 bg-[#192B69] p-1 rounded-md border-2 border-[#6185ED]">
                <button
                  type="button"
                  onClick={() => setChartMode('glucose')}
                  className={`min-h-[36px] px-3 text-xs font-bold rounded-sm transition-all flex items-center gap-1.5 ${
                    chartMode === 'glucose'
                      ? 'bg-[#3A5BC4] text-[#FFF7DF] border border-[#FFD859]'
                      : 'text-[#C2D3FA]'
                  }`}
                >
                  <Droplet className="w-3.5 h-3.5 text-[#6CE4FF]" />
                  <span>血糖曲線</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bp')}
                  className={`min-h-[36px] px-3 text-xs font-bold rounded-sm transition-all flex items-center gap-1.5 ${
                    chartMode === 'bp'
                      ? 'bg-[#3A5BC4] text-[#FFF7DF] border border-[#FFD859]'
                      : 'text-[#C2D3FA]'
                  }`}
                >
                  <HeartPulse className="w-3.5 h-3.5 text-[#FF6B8B]" />
                  <span>血壓雙線</span>
                </button>
              </div>
            </div>

            {/* GLUCOSE AUTO-ZOOM HIGH-CONTRAST DARK RPG CHART */}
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
                      lvl === 'danger' ? '#FF6B8B' : lvl === 'warning' ? '#FFD859' : '#44F09A';

                    const areaPath =
                      `M ${coords[0].cx},${plotBottom} ` +
                      coords.map((c) => `L ${c.cx},${c.cy}`).join(' ') +
                      ` L ${coords[coords.length - 1].cx},${plotBottom} Z`;

                    const refLines = [
                      { val: 140, color: '#FF6B8B', dash: '5 3' },
                      { val: 126, color: '#FF6B8B', dash: '3 3' },
                      { val: 100, color: '#FFD859', dash: '4 3' },
                      { val: 70, color: '#FF6B8B', dash: '4 3' },
                    ].filter((r) => r.val > minG + 4 && r.val < maxG - 4);

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs sm:text-sm font-bold text-[#FFF7DF]">
                            血糖變化戰圖（自動放大波動）
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold text-[#E8F0FF]">
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#44F09A] inline-block" />
                              理想
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#FFD859] inline-block" />
                              偏高/波動
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rotate-45 bg-[#FF6B8B] inline-block" />
                              紅字警戒
                            </span>
                          </div>
                        </div>

                        {(hasDanger || swing >= 20) && (
                          <div
                            className={`p-3 rounded-lg border-2 text-xs sm:text-sm font-bold leading-snug flex items-start gap-2 ${
                              hasDanger || swing >= 35
                                ? 'bg-[#6B1D3B] border-[#FF6B8B] text-[#FFA6B5]'
                                : 'bg-[#664512] border-[#FFD859] text-[#FFE599]'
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

                        <div className="w-full rounded-lg bg-[#172761] border-2 border-[#5B7EE6] p-2">
                          <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                            <defs>
                              <linearGradient id="glucoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop
                                  offset="0%"
                                  stopColor={hasDanger ? '#FF6B8B' : hasWarning ? '#FFD859' : '#44F09A'}
                                  stopOpacity="0.28"
                                />
                                <stop
                                  offset="100%"
                                  stopColor={hasDanger ? '#FF6B8B' : hasWarning ? '#FFD859' : '#44F09A'}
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
                                  fill="#FF6B8B"
                                  opacity="0.14"
                                />
                                {bandDangerHigh.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandDangerHigh.y + 12}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#FF8FA3"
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
                                  fill="#FFD859"
                                  opacity="0.11"
                                />
                                {bandWarning.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandWarning.y + 12}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#FFE08A"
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
                                  fill="#44F09A"
                                  opacity="0.11"
                                />
                                {bandSafe.height >= 18 && (
                                  <text
                                    x={plotRight - 5}
                                    y={bandSafe.y + bandSafe.height - 5}
                                    textAnchor="end"
                                    fontSize="9"
                                    fontWeight="700"
                                    fill="#6CF0AD"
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
                                fill="#FF6B8B"
                                opacity="0.14"
                              />
                            )}

                            <text
                              x={plotLeft - 6}
                              y={plotTop + 4}
                              textAnchor="end"
                              fontSize="10"
                              className="fill-[#C2D3FA] font-clinical font-bold"
                            >
                              {maxG}
                            </text>
                            <text
                              x={plotLeft - 6}
                              y={plotBottom + 3}
                              textAnchor="end"
                              fontSize="10"
                              className="fill-[#C2D3FA] font-clinical font-bold"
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
                                    opacity="0.85"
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
                                    <circle cx={cx} cy={cy} r="10" fill={dotColor} opacity="0.22" />
                                  )}
                                  {st.level === 'danger' ? (
                                    <rect
                                      x={cx - 5}
                                      y={cy - 5}
                                      width="10"
                                      height="10"
                                      rx="1"
                                      transform={`rotate(45 ${cx} ${cy})`}
                                      fill={dotColor}
                                      stroke="#172761"
                                      strokeWidth="2"
                                    />
                                  ) : (
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r="5.5"
                                      fill={dotColor}
                                      stroke="#172761"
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
                                        ? '#FF9FB0'
                                        : st.level === 'warning'
                                        ? '#FFE599'
                                        : '#6CF0AD'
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
                                    className="font-clinical fill-[#C2D3FA]"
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
                <div className="p-4 rounded-lg well-inset text-center text-sm text-[#C2D3FA]">
                  累積 2 筆以上血糖紀錄即可自動繪製趨勢戰圖。
                </div>
              ))}

            {/* BLOOD PRESSURE DUAL-LINE DARK RPG CHART */}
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
                          <div className="text-xs sm:text-sm font-bold text-[#FFF7DF]">
                            血壓雙線戰圖（實線收縮壓／虛線舒張壓）
                          </div>
                          <div className="flex items-center gap-3 text-[11px] font-bold text-[#E8F0FF]">
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-0.5 bg-[#FF6B8B] inline-block" />
                              收縮壓
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-3 h-0.5 border-t-2 border-dashed border-[#6CE4FF] inline-block" />
                              舒張壓
                            </span>
                          </div>
                        </div>

                        <div className="w-full rounded-lg bg-[#172761] border-2 border-[#5B7EE6] p-2">
                          <svg viewBox="0 0 380 225" className="w-full h-56 sm:h-64 select-none">
                            {[
                              { val: 130, color: '#FF6B8B', label: '130' },
                              { val: 80, color: '#6CE4FF', label: '80' },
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
                                    strokeWidth="1.2"
                                    strokeDasharray="4 3"
                                    opacity="0.75"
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
                              stroke="#FF6B8B"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={sbpLine}
                            />
                            <polyline
                              fill="none"
                              stroke="#6CE4FF"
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
                                  <circle cx={cx} cy={cyS} r="4.8" fill="#FF6B8B" stroke="#172761" strokeWidth="1.8" />
                                  <text
                                    x={cx}
                                    y={cyS - 9}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fontWeight="bold"
                                    fill="#FF9FB0"
                                    className="font-clinical"
                                  >
                                    {p.systolicBP}
                                  </text>
                                  <circle cx={cx} cy={cyD} r="4.5" fill="#6CE4FF" stroke="#172761" strokeWidth="1.8" />
                                  <text
                                    x={cx}
                                    y={cyD + 14}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fontWeight="bold"
                                    fill="#9BE8FF"
                                    className="font-clinical"
                                  >
                                    {p.diastolicBP}
                                  </text>
                                  <text
                                    x={cx}
                                    y="212"
                                    textAnchor="middle"
                                    fontSize="9.5"
                                    className="font-clinical fill-[#C2D3FA]"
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
                <div className="p-4 rounded-lg well-inset text-center text-sm text-[#C2D3FA]">
                  累積 2 筆以上血壓紀錄即可自動繪製血壓雙線戰圖。
                </div>
              ))}

            {/* Export / Sample / Backup Action Bar */}
            <div className="pt-3 border-t-2 border-[#4A6BD4] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrintLogbook}
                className="min-h-[44px] px-4 text-sm font-bold rounded-md rpg-btn-crimson flex items-center gap-1.5"
              >
                <FileDown className="w-4 h-4" />
                <span>匯出 MD 回診紀錄表</span>
              </button>
              <button
                type="button"
                onClick={triggerLoadSample}
                className="min-h-[44px] px-3.5 text-sm font-bold rounded-md rpg-btn-gold flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>載入 6 天範例</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                disabled={logs.length === 0}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#E8F0FF] bg-[#2D4AA8] hover:bg-[#3B5FD1] border-2 border-[#6B90F5] rounded-md flex items-center gap-1.5 disabled:opacity-45"
              >
                <Download className="w-4 h-4" />
                <span>備份 JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 text-sm font-bold text-[#E8F0FF] bg-[#2D4AA8] hover:bg-[#3B5FD1] border-2 border-[#6B90F5] rounded-md flex items-center gap-1.5"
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

          {/* Complete Chronological Adventure Quest List */}
          <section className="techo-paper rounded-xl p-4 sm:p-6 space-y-3.5">
            <h3 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF] flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-[#6CE4FF]" />
              <span>完整冒險紀錄清單（共 {sortedLogs.length} 筆）</span>
            </h3>

            {editNotice && (
              <div className="text-xs sm:text-sm font-bold text-[#6CF0AD] bg-[#145941] border border-[#44F09A] px-3 py-2 rounded-md">
                {editNotice}
              </div>
            )}

            {sortedLogs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-[#C2D3FA]">
                  冒險日誌還是空白的，快去「今日打卡」寫下第一筆紀錄！
                </p>
                <button
                  type="button"
                  onClick={triggerLoadSample}
                  className="min-h-[44px] px-4 py-2 rounded-md rpg-btn-gold text-sm font-bold inline-flex items-center gap-1.5"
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
                      className="p-4 rounded-lg well-inset space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-bold text-[#C2D3FA] flex flex-wrap items-center gap-1.5">
                          <span className="font-clinical text-[#FFF7DF]">
                            {log.dateStr} {log.timeStr}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#3354BD] border border-[#6B90F5] text-[#E8F0FF] text-xs">
                            <SlotIcon className="w-3 h-3 text-[#44F09A]" />
                            {SLOT_LABELS[log.slot].label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 -mt-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            aria-label="修改此筆紀錄"
                            title="修改此筆紀錄"
                            onClick={() => setEditingEntry(log)}
                            className="min-w-[36px] min-h-[36px] rounded-md text-[#C2D3FA] hover:text-[#FFD859] hover:bg-[#3354BD] flex items-center justify-center transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="刪除此筆紀錄"
                            title="刪除此筆紀錄"
                            onClick={() => onDeleteLog(log.id)}
                            className="min-w-[36px] min-h-[36px] rounded-md text-[#C2D3FA] hover:text-[#FF6B8B] hover:bg-[#3354BD] flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {log.glucose !== undefined && gEval && (
                          <div className="flex items-center gap-1.5 bg-[#29449C] px-3 py-1.5 rounded-md border border-[#5B7EE6]">
                            <Droplet className="w-3.5 h-3.5 text-[#6CE4FF]" />
                            <span className="text-xs font-bold text-[#C2D3FA]">血糖</span>
                            <span className="font-clinical text-lg font-bold text-[#FFF7DF]">
                              {log.glucose}
                            </span>
                            <span
                              className={`text-xs font-bold px-1.5 py-0.5 rounded-sm ${
                                gEval.level === 'danger'
                                  ? 'bg-[#6B1D3B] text-[#FF8FA3]'
                                  : gEval.level === 'warning'
                                  ? 'bg-[#664512] text-[#FFE08A]'
                                  : 'bg-[#145941] text-[#6CF0AD]'
                              }`}
                            >
                              {gEval.label}
                            </span>
                          </div>
                        )}
                        {log.systolicBP !== undefined && log.diastolicBP !== undefined && bEval && (
                          <div className="flex items-center gap-1.5 bg-[#29449C] px-3 py-1.5 rounded-md border border-[#5B7EE6]">
                            <HeartPulse className="w-3.5 h-3.5 text-[#FF6B8B]" />
                            <span className="text-xs font-bold text-[#C2D3FA]">血壓</span>
                            <span className="font-clinical text-lg font-bold text-[#FFF7DF]">
                              {log.systolicBP}/{log.diastolicBP}
                            </span>
                            {log.pulse !== undefined && (
                              <span className="text-xs font-clinical text-[#C2D3FA]">
                                {log.pulse} bpm
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {(log.tags.length > 0 || log.note) && (
                        <div className="text-xs sm:text-sm text-[#E8F0FF]">
                          {[...log.tags, log.note].filter(Boolean).join(' · ')}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenEncouragementCard(log)}
                        className="w-full text-left pt-2 border-t border-[#4465C9] text-xs sm:text-sm text-[#6CF0AD] font-medium flex items-center justify-between gap-2"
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

      {/* ================= SUB-TAB 3: QUEST CALENDAR & ACHIEVEMENT RELICS ================= */}
      {subTab === 'rewards' && (
        <div className="space-y-5">
          {/* Monthly Guild Quest Calendar */}
          <section className="techo-paper rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#FFD859]" />
                <h2 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF]">
                  勇者出勤月曆集章本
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
                  className="min-w-[38px] min-h-[38px] rounded-md bg-[#2D4AA8] border-2 border-[#6B90F5] text-[#FFF7DF] flex items-center justify-center hover:bg-[#3D62D6]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2.5 font-clinical font-bold text-sm text-[#FFE599]">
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
                  className="min-w-[38px] min-h-[38px] rounded-md bg-[#2D4AA8] border-2 border-[#6B90F5] text-[#FFF7DF] flex items-center justify-center hover:bg-[#3D62D6]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['日', '一', '二', '三', '四', '五', '六'].map((w) => (
                <div key={w} className="text-xs font-bold text-[#C2D3FA] py-1">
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
                    className={`h-13 rounded-md border-2 flex flex-col items-center justify-center transition-all ${
                      hasLog
                        ? 'bg-[#145941] border-[#44F09A] text-[#6CF0AD]'
                        : cell.isToday
                        ? 'bg-[#664512] border-[#FFD859] text-[#FFE599]'
                        : 'bg-[#1D3175] border-[#4869CF] text-[#A8BCF0]'
                    }`}
                  >
                    <span className="font-clinical text-xs font-bold leading-none">
                      {cell.day}
                    </span>
                    <span className="text-sm leading-none mt-1">
                      {hasLog ? ((cell.count || 0) >= 2 ? '⭐' : '⚔️') : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="text-xs sm:text-sm text-[#E8F0FF] flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>⚔️ 每日 1 筆委託 · ⭐ 每日 2 筆以上（早晚雙打卡）</span>
              <span className="font-bold text-[#44F09A]">
                累計已打卡 {stats.uniqueDays} 天
              </span>
            </div>
          </section>

          {/* RPG Achievement Relics Vault */}
          <section className="techo-paper rounded-xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FFD859]" />
                <div>
                  <h2 className="font-editorial text-base sm:text-lg font-bold text-[#FFF7DF]">
                    公會成就勳章寶庫
                  </h2>
                  <p className="text-xs text-[#C2D3FA]">
                    持續完成每日記錄委託，解鎖傳說級健康勳章
                  </p>
                </div>
              </div>
              <span className="text-sm font-clinical font-bold text-[#FFE599] bg-[#6B4913] border border-[#FFD859] px-3 py-1 rounded-md">
                {stats.unlockedBadgeIds.length} / {BADGE_DEFINITIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = stats.unlockedBadgeIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`p-3.5 rounded-lg border-2 text-center transition-all flex flex-col items-center justify-between ${
                      unlocked
                        ? 'bg-gradient-to-b from-[#4F3F1A] to-[#2A4296] border-[#FFD859] shadow-[0_0_16px_-6px_rgba(247,195,82,0.5),2px_2px_0_#121D4A]'
                        : 'bg-[#1C3073] border-[#4A6BD4] opacity-55 grayscale'
                    }`}
                  >
                    <div className="text-3xl my-1">{badge.emoji}</div>
                    <div>
                      <div className="text-sm font-bold text-[#FFF7DF] leading-snug">
                        {badge.title}
                      </div>
                      <div className="text-xs text-[#C2D3FA] mt-0.5 leading-snug">
                        {badge.criteriaText}
                      </div>
                    </div>
                    <div
                      className={`mt-2 text-xs font-bold flex items-center gap-1 ${
                        unlocked ? 'text-[#44F09A]' : 'text-[#A8BCF0]'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>已解鎖</span>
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
