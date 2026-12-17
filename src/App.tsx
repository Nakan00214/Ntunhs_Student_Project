/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { HealthInputs } from './types/health';
import { BadgeDefinition, DailyLogEntry, MeasurementSlot } from './types/logbook';
import { PRESET_CASES } from './constants/presets';
import { pickUniqueEncouragement } from './constants/encouragements';
import {
  evaluateMetabolicSyndrome,
  evaluateAllMetrics,
  getRadarDataPoints,
  generateLifestylePrescription,
} from './utils/healthCalculator';
import {
  BADGE_DEFINITIONS,
  computeLogbookStats,
  createSampleSixDayLogs,
  formatLocalDate,
  formatLocalTime,
  getEntryOverallStatus,
} from './utils/logbookUtils';
import { TechoHeader, MainSection } from './components/TechoHeader';
import { DailyLogbookView, LogbookSubTab } from './components/DailyLogbookView';
import { CelebrationModal } from './components/CelebrationModal';
import { QuizCardDeck } from './components/QuizCardDeck';
import { TechoResultView } from './components/TechoResultView';
import { QuickPresetModal } from './components/QuickPresetModal';
import { OfficialHpaModal } from './components/OfficialHpaModal';
import { ProjectSpecModal } from './components/ProjectSpecModal';
import { MarkdownExportModal } from './components/MarkdownExportModal';
import {
  generateHealthReportMarkdown,
  generateLogbookMarkdown,
} from './utils/markdownReportExporter';
import { MascotType } from './components/ChibiMascot';
import { PenLine, BookOpen, ClipboardList, Bookmark, Sparkles } from 'lucide-react';

const STORAGE_LOGS_KEY = 'healthvibe_daily_logs_v1';
const STORAGE_SEEN_IDS_KEY = 'healthvibe_seen_encouragement_ids_v1';

function loadStoredLogs(): DailyLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSeenIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_SEEN_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : [];
  } catch {
    return [];
  }
}

export default function App() {
  // Primary default view: Daily Glucose & BP Logbook ('logbook'), preserving Analyzer ('analyzer')
  const [activeSection, setActiveSection] = useState<MainSection>('logbook');
  const [logbookSubTab, setLogbookSubTab] = useState<LogbookSubTab>('record');
  const [seniorMode, setSeniorMode] = useState(false);

  // Daily Logbook state (persisted locally on device)
  const [logs, setLogs] = useState<DailyLogEntry[]>(() => loadStoredLogs());
  const [seenIds, setSeenIds] = useState<number[]>(() => loadSeenIds());
  const [celebrationState, setCelebrationState] = useState<{
    isOpen: boolean;
    entry: DailyLogEntry | null;
    mascot: MascotType;
    newlyUnlockedBadges: BadgeDefinition[];
  }>({
    isOpen: false,
    entry: null,
    mascot: 'doctor_shiba',
    newlyUnlockedBadges: [],
  });

  // Health Checkup Analyzer state
  const [inputs, setInputs] = useState<HealthInputs>(PRESET_CASES[0].data);
  const [currentStep, setCurrentStep] = useState(1);
  const [isResultView, setIsResultView] = useState(false);

  // Shared modals
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false);
  const [isSpecOpen, setIsSpecOpen] = useState(false);

  // Persist logs & seen encouragement IDs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs));
    } catch {
      // ignore storage quota errors
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SEEN_IDS_KEY, JSON.stringify(seenIds));
    } catch {
      // ignore storage quota errors
    }
  }, [seenIds]);

  // Sync senior-text-mode on root <html>
  useEffect(() => {
    document.documentElement.classList.toggle('senior-text-mode', seniorMode);
    return () => {
      document.documentElement.classList.remove('senior-text-mode');
    };
  }, [seniorMode]);

  const logbookStats = useMemo(() => computeLogbookStats(logs), [logs]);

  // Analyzer calculations
  const metabolicResult = useMemo(() => evaluateMetabolicSyndrome(inputs), [inputs]);
  const metrics = useMemo(() => evaluateAllMetrics(inputs), [inputs]);
  const radarData = useMemo(() => getRadarDataPoints(inputs), [inputs]);
  const prescription = useMemo(
    () => generateLifestylePrescription(inputs, metabolicResult),
    [inputs, metabolicResult]
  );
  const [customMealSwaps, setCustomMealSwaps] = useState<
    typeof prescription.dietPlan.mealSwaps | null
  >(null);

  useEffect(() => {
    setCustomMealSwaps(null);
  }, [prescription]);

  const effectivePrescription = useMemo(
    () =>
      customMealSwaps
        ? {
            ...prescription,
            dietPlan: {
              ...prescription.dietPlan,
              mealSwaps: customMealSwaps,
            },
          }
        : prescription,
    [prescription, customMealSwaps]
  );

  const recentTrendText = useMemo(() => {
    const recentG = logs
      .map((l) => l.glucose)
      .filter((g): g is number => typeof g === 'number')
      .slice(0, 5);
    if (recentG.length < 2) return undefined;
    const avg = Math.round(recentG.reduce((acc, val) => acc + val, 0) / recentG.length);
    return `近 ${recentG.length} 次平均血糖約 ${avg} mg/dL`;
  }, [logs]);

  const handleAddLog = (newData: {
    slot: MeasurementSlot;
    glucose?: number;
    systolicBP?: number;
    diastolicBP?: number;
    pulse?: number;
    tags: string[];
    note?: string;
  }) => {
    const now = new Date();
    const prevBadgeSet = new Set(logbookStats.unlockedBadgeIds);

    const status = getEntryOverallStatus(newData);
    const provisionalEntry: DailyLogEntry = {
      id: `log_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      dateStr: formatLocalDate(now),
      timeStr: formatLocalTime(now),
      timestamp: now.getTime(),
      slot: newData.slot,
      glucose: newData.glucose,
      systolicBP: newData.systolicBP,
      diastolicBP: newData.diastolicBP,
      pulse: newData.pulse,
      tags: newData.tags,
      note: newData.note,
      encouragementId: 0,
      encouragementText: '',
    };

    const nextLogsPreview = [provisionalEntry, ...logs];
    const nextStats = computeLogbookStats(nextLogsPreview);

    const { item, nextSeenIds } = pickUniqueEncouragement({
      seenIds,
      status,
      slot: newData.slot,
      streak: nextStats.currentStreak,
    });

    const finalEntry: DailyLogEntry = {
      ...provisionalEntry,
      encouragementId: item.id,
      encouragementText: item.text,
    };

    const newlyUnlocked = BADGE_DEFINITIONS.filter(
      (b) => nextStats.unlockedBadgeIds.includes(b.id) && !prevBadgeSet.has(b.id)
    );

    setLogs((prev) => [finalEntry, ...prev]);
    setSeenIds(nextSeenIds);
    setCelebrationState({
      isOpen: true,
      entry: finalEntry,
      mascot: item.mascot,
      newlyUnlockedBadges: newlyUnlocked,
    });
  };

  const handleSaveAiMessage = (entryId: string, aiMessage: string) => {
    setLogs((prev) =>
      prev.map((item) =>
        item.id === entryId ? { ...item, aiEncouragement: aiMessage } : item
      )
    );
    setCelebrationState((prev) =>
      prev.entry && prev.entry.id === entryId
        ? { ...prev, entry: { ...prev.entry, aiEncouragement: aiMessage } }
        : prev
    );
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateLog = (updated: DailyLogEntry) => {
    setLogs((prev) =>
      prev
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => b.timestamp - a.timestamp)
    );
    setCelebrationState((prev) =>
      prev.entry && prev.entry.id === updated.id
        ? { ...prev, entry: updated }
        : prev
    );
  };

  const handleLoadSampleSixDays = () => {
    const sample = createSampleSixDayLogs();
    setLogs((prev) => {
      const nonSample = prev.filter((item) => !item.id.startsWith('sample_'));
      return [...nonSample, ...sample].sort((a, b) => b.timestamp - a.timestamp);
    });
    setSeenIds((prev) => {
      const next = new Set(prev);
      for (const s of sample) next.add(s.encouragementId);
      return Array.from(next);
    });
  };

  const handleImportLogs = (imported: DailyLogEntry[]) => {
    setLogs((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const merged = [...prev];
      for (const item of imported) {
        if (!existingIds.has(item.id)) {
          merged.push(item);
        }
      }
      return merged.sort((a, b) => b.timestamp - a.timestamp);
    });
  };

  const handleOpenEncouragementCard = (entry: DailyLogEntry) => {
    setCelebrationState({
      isOpen: true,
      entry,
      mascot: 'doctor_shiba',
      newlyUnlockedBadges: [],
    });
  };

  const handleSelectPreset = (presetData: HealthInputs) => {
    setInputs(presetData);
    setActiveSection('analyzer');
    setIsResultView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [mdExportState, setMdExportState] = useState<{
    isOpen: boolean;
    title: string;
    filename: string;
    content: string;
  }>({
    isOpen: false,
    title: '',
    filename: '',
    content: '',
  });

  const handleExportMarkdown = () => {
    if (activeSection === 'logbook') {
      const { filename, content } = generateLogbookMarkdown(logs, logbookStats);
      setMdExportState({
        isOpen: true,
        title: '匯出血糖血壓回診紀錄 (.md)',
        filename,
        content,
      });
    } else {
      const { filename, content } = generateHealthReportMarkdown(
        inputs,
        metabolicResult,
        metrics,
        effectivePrescription
      );
      setMdExportState({
        isOpen: true,
        title: '匯出健檢紅字評估處方 (.md)',
        filename,
        content,
      });
    }
  };

  return (
    <div className="min-h-screen text-[#111827]">
      <TechoHeader
        activeSection={activeSection}
        activeLogbookTab={logbookSubTab}
        logCount={logs.length}
        onSelectRecord={() => {
          setActiveSection('logbook');
          setLogbookSubTab('record');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectHistory={() => {
          setActiveSection('logbook');
          setLogbookSubTab('history');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectRewards={() => {
          setActiveSection('logbook');
          setLogbookSubTab('rewards');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectAnalyzer={() => {
          setActiveSection('analyzer');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        seniorMode={seniorMode}
        onToggleSeniorMode={() => setSeniorMode(!seniorMode)}
        onLoadSampleSixDays={() => {
          handleLoadSampleSixDays();
          setActiveSection('logbook');
        }}
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenGuidelines={() => setIsGuidelinesOpen(true)}
        onOpenSpec={() => setIsSpecOpen(true)}
        onPrintReport={handleExportMarkdown}
      />

      <main className="pb-24 md:pb-8">
        {/* Section 1: Daily Glucose & BP Logbook (Default Home) */}
        {activeSection === 'logbook' && (
          <DailyLogbookView
            logs={logs}
            stats={logbookStats}
            subTab={logbookSubTab}
            onChangeSubTab={setLogbookSubTab}
            onAddLog={handleAddLog}
            onUpdateLog={handleUpdateLog}
            onDeleteLog={handleDeleteLog}
            onLoadSampleSixDays={handleLoadSampleSixDays}
            onImportLogs={handleImportLogs}
            onPrintLogbook={handleExportMarkdown}
            onOpenEncouragementCard={handleOpenEncouragementCard}
          />
        )}

        {/* Section 2: Preserved Health Checkup Red-Flag Analyzer */}
        {activeSection === 'analyzer' && (
          <div>
            {/* Analyzer sub-switcher between Quiz Cards and Diagnosis Result */}
            <div className="max-w-2xl mx-auto px-3 sm:px-4 pt-4">
              <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border-2 border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setIsResultView(false)}
                  className={`min-h-[48px] px-3 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    !isResultView
                      ? 'bg-[#166534] text-white'
                      : 'text-[#374151] hover:bg-[#F3F5F3]'
                  }`}
                >
                  <Bookmark className="w-4 h-4 shrink-0" />
                  <span>健檢填寫 ({currentStep}/5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsResultView(true)}
                  className={`min-h-[48px] px-3 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    isResultView
                      ? 'bg-[#166534] text-white'
                      : 'text-[#374151] hover:bg-[#F3F5F3]'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>紅字診斷報告</span>
                </button>
              </div>
            </div>

            {!isResultView ? (
              <div className="py-2 sm:py-4">
                <QuizCardDeck
                  inputs={inputs}
                  currentStep={currentStep}
                  totalSteps={5}
                  onStepChange={(step) => setCurrentStep(step)}
                  onInputChange={(newInputs) => setInputs(newInputs)}
                  onCompleteQuiz={() => setIsResultView(true)}
                  onOpenPresets={() => setIsPresetsOpen(true)}
                />
              </div>
            ) : (
              <TechoResultView
                inputs={inputs}
                result={metabolicResult}
                metrics={metrics}
                radarData={radarData}
                prescription={prescription}
                onMealSwapsChange={setCustomMealSwaps}
                onRetakeQuiz={() => {
                  setIsResultView(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onPrintReport={handleExportMarkdown}
                onOpenGuidelines={() => setIsGuidelinesOpen(true)}
              />
            )}
          </div>
        )}

        {/* Quiet High-Contrast Footer */}
        <footer className="mt-10 border-t-2 border-[#E2E8F0] bg-white py-6 px-4 text-center text-xs sm:text-sm text-[#4B5563] space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-bold text-[#111827]">
            <span>HealthVibe 健康本</span>
            <button
              type="button"
              onClick={() => setIsGuidelinesOpen(true)}
              className="text-[#166534] underline underline-offset-4 py-1"
            >
              衛福部 2022–2026 指引
            </button>
            <button
              type="button"
              onClick={() => setIsSpecOpen(true)}
              className="text-[#166534] underline underline-offset-4 py-1"
            >
              專題說明書
            </button>
          </div>
          <p className="max-w-xl mx-auto text-xs leading-relaxed text-[#4B5563]">
            依據衛生福利部國民健康署《代謝症候群防治計畫照護手冊》與 2022 台灣高血壓治療指引製作。
            所有紀錄安全保存於本機瀏覽器，僅供自我健康管理與回診參考，醫療診斷請依專科醫師指示。
          </p>
        </footer>
      </main>

      {/* Fixed Mobile Bottom Navigation Bar (3 Large Clear Senior Tabs) */}
      <nav
        aria-label="手機底部主導覽"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#CBD5E1] shadow-[0_-4px_12px_rgba(15,23,42,0.08)]"
      >
        <div className="grid grid-cols-3 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => {
              setActiveSection('logbook');
              setLogbookSubTab('record');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[64px] py-2 px-1 flex flex-col items-center justify-center gap-0.5 font-bold text-sm transition-colors ${
              activeSection === 'logbook' && logbookSubTab === 'record'
                ? 'text-[#166534] bg-[#ECFDF5] border-t-4 border-[#166534]'
                : 'text-[#4B5563] border-t-4 border-transparent'
            }`}
          >
            <PenLine className="w-5 h-5 shrink-0" />
            <span>今日打卡</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSection('logbook');
              setLogbookSubTab('history');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[64px] py-2 px-1 flex flex-col items-center justify-center gap-0.5 font-bold text-sm transition-colors ${
              activeSection === 'logbook' && logbookSubTab !== 'record'
                ? 'text-[#166534] bg-[#ECFDF5] border-t-4 border-[#166534]'
                : 'text-[#4B5563] border-t-4 border-transparent'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" />
            <span>紀錄本{logs.length > 0 ? `(${logs.length})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSection('analyzer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[64px] py-2 px-1 flex flex-col items-center justify-center gap-0.5 font-bold text-sm transition-colors ${
              activeSection === 'analyzer'
                ? 'text-[#166534] bg-[#ECFDF5] border-t-4 border-[#166534]'
                : 'text-[#4B5563] border-t-4 border-transparent'
            }`}
          >
            <ClipboardList className="w-5 h-5 shrink-0" />
            <span>紅字解析</span>
          </button>
        </div>
      </nav>

      {/* Celebration Modal with Stamp Animation & Personalized Cheer */}
      <CelebrationModal
        isOpen={celebrationState.isOpen}
        entry={celebrationState.entry}
        mascot={celebrationState.mascot}
        currentStreak={logbookStats.currentStreak}
        newlyUnlockedBadges={celebrationState.newlyUnlockedBadges}
        recentTrendText={recentTrendText}
        onSaveAiMessage={handleSaveAiMessage}
        onViewLogbook={() => {
          setCelebrationState((prev) => ({ ...prev, isOpen: false }));
          setActiveSection('logbook');
          setLogbookSubTab('history');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClose={() => setCelebrationState((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Preset Modal */}
      <QuickPresetModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={handleSelectPreset}
      />

      {/* Official Guidelines Modal */}
      <OfficialHpaModal
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />

      {/* Project Spec Proposal Modal */}
      <ProjectSpecModal
        isOpen={isSpecOpen}
        onClose={() => setIsSpecOpen(false)}
      />

      {/* Context-Aware UTF-8 Markdown Report Export Modal */}
      <MarkdownExportModal
        isOpen={mdExportState.isOpen}
        title={mdExportState.title}
        filename={mdExportState.filename}
        content={mdExportState.content}
        onClose={() => setMdExportState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
