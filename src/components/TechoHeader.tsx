import React, { useState } from 'react';
import {
  Menu,
  X,
  FileDown,
  Sparkles,
  Type,
  ShieldCheck,
  BookOpen,
  ClipboardList,
  PenLine,
  Award,
  FileText,
  HeartPulse,
  Check,
} from 'lucide-react';

export type MainSection = 'logbook' | 'analyzer';

interface TechoHeaderProps {
  activeSection: MainSection;
  activeLogbookTab: 'record' | 'history' | 'rewards';
  logCount: number;
  onSelectRecord: () => void;
  onSelectHistory: () => void;
  onSelectRewards: () => void;
  onSelectAnalyzer: () => void;
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  onLoadSampleSixDays: () => void;
  onOpenPresets: () => void;
  onOpenGuidelines: () => void;
  onOpenSpec: () => void;
  onPrintReport: () => void;
}

export const TechoHeader: React.FC<TechoHeaderProps> = ({
  activeSection,
  activeLogbookTab,
  logCount,
  onSelectRecord,
  onSelectHistory,
  onSelectRewards,
  onSelectAnalyzer,
  seniorMode,
  onToggleSeniorMode,
  onLoadSampleSixDays,
  onOpenPresets,
  onOpenGuidelines,
  onOpenSpec,
  onPrintReport,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const runAndClose = (fn: () => void) => {
    setDrawerOpen(false);
    fn();
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b-2 border-[#CBD5E1] px-3 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          {/* Clean Brand */}
          <button
            type="button"
            onClick={onSelectRecord}
            className="flex items-center gap-2 text-left min-h-[44px] min-w-0 shrink overflow-hidden"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#166534] text-white flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 overflow-hidden">
              <div className="text-base sm:text-lg font-black text-[#111827] leading-tight truncate">
                HealthVibe <span className="text-[#166534]">健康本</span>
              </div>
              <p className="text-xs font-medium text-[#4B5563] hidden sm:block leading-tight">
                每日血糖血壓本 · 國健署標準
              </p>
            </div>
          </button>

          {/* Desktop Primary Tabs (3 clean items) */}
          <nav
            aria-label="主功能導覽"
            className="hidden md:flex items-center gap-1.5 bg-[#F1F5F9] p-1 rounded-xl border border-[#CBD5E1]"
          >
            <button
              type="button"
              onClick={onSelectRecord}
              className={`min-h-[42px] px-4 text-sm font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'logbook' && activeLogbookTab === 'record'
                  ? 'bg-[#166534] text-white'
                  : 'text-[#1F2937] hover:bg-white'
              }`}
            >
              <PenLine className="w-4 h-4 shrink-0" />
              <span>今日打卡</span>
            </button>
            <button
              type="button"
              onClick={onSelectHistory}
              className={`min-h-[42px] px-4 text-sm font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'logbook' && activeLogbookTab !== 'record'
                  ? 'bg-[#166534] text-white'
                  : 'text-[#1F2937] hover:bg-white'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>紀錄本{logCount > 0 ? ` (${logCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={onSelectAnalyzer}
              className={`min-h-[42px] px-4 text-sm font-bold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeSection === 'analyzer'
                  ? 'bg-[#166534] text-white'
                  : 'text-[#1F2937] hover:bg-white'
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>紅字解析</span>
            </button>
          </nav>

          {/* Single Clean Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="開啟功能選單"
            aria-expanded={drawerOpen}
            className="min-h-[46px] px-3.5 rounded-xl bg-[#F8FAF8] hover:bg-[#ECFDF5] border-2 border-[#166534] text-[#166534] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Menu className="w-5 h-5 shrink-0" />
            <span>選單</span>
          </button>
        </div>
      </header>

      {/* Slide-Over Hamburger Menu Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            aria-label="更多功能選單"
            className="w-full max-w-[320px] bg-white h-full border-l-2 border-[#CBD5E1] shadow-2xl flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b-2 border-[#E2E8F0]">
              <span className="text-lg font-black text-[#111827]">更多工具與設定</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="關閉選單"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F1F5F9] text-[#111827] flex items-center justify-center"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Menu Items — Big 52px Senior-Friendly Rows */}
            <div className="p-4 space-y-2.5 flex-1">
              {/* Extra-Large Font Toggle */}
              <button
                type="button"
                onClick={onToggleSeniorMode}
                aria-pressed={seniorMode}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl border-2 text-left font-bold flex items-center justify-between gap-3 transition-colors ${
                  seniorMode
                    ? 'bg-[#DCFCE7] border-[#166534] text-[#14532D]'
                    : 'bg-[#F8FAF8] border-[#CBD5E1] text-[#111827] hover:bg-[#F1F5F9]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Type className="w-5 h-5 text-[#166534] shrink-0" />
                  <span>
                    <span className="block text-base leading-tight">特大字模式</span>
                    <span className="block text-xs font-medium text-[#4B5563] mt-0.5">
                      {seniorMode ? '已開啟特大字體' : '目前為舒適大字，點此再放大'}
                    </span>
                  </span>
                </span>
                {seniorMode && <Check className="w-5 h-5 text-[#166534] shrink-0" />}
              </button>

              {/* Export Markdown Report */}
              <button
                type="button"
                onClick={() => runAndClose(onPrintReport)}
                className="w-full min-h-[54px] px-4 py-3 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border-2 border-[#FCA5A5] text-[#991B1B] font-bold text-base flex items-center gap-3"
              >
                <FileDown className="w-5 h-5 shrink-0" />
                <span>匯出回診報告 (.md)</span>
              </button>

              {/* Load 6-Day Sample */}
              <button
                type="button"
                onClick={() => runAndClose(onLoadSampleSixDays)}
                className="w-full min-h-[54px] px-4 py-3 rounded-xl bg-[#FFFBEB] hover:bg-[#FEF3C7] border-2 border-[#FCD34D] text-[#92400E] font-bold text-base flex items-center gap-3"
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <span>載入 6 天範例資料</span>
              </button>

              <div className="my-2 border-t border-[#E2E8F0]" />

              {/* Jump to Badges & Calendar */}
              <button
                type="button"
                onClick={() => runAndClose(onSelectRewards)}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#F8FAF8] border-2 border-[#E2E8F0] text-[#111827] font-bold text-base flex items-center gap-3"
              >
                <Award className="w-5 h-5 text-[#B45309] shrink-0" />
                <span>集章月曆與徽章</span>
              </button>

              {/* Analyzer Demo Cases */}
              <button
                type="button"
                onClick={() => runAndClose(onOpenPresets)}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#F8FAF8] border-2 border-[#E2E8F0] text-[#111827] font-bold text-base flex items-center gap-3"
              >
                <ClipboardList className="w-5 h-5 text-[#166534] shrink-0" />
                <span>健檢示範案例</span>
              </button>

              {/* Official HPA Guidelines */}
              <button
                type="button"
                onClick={() => runAndClose(onOpenGuidelines)}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#F8FAF8] border-2 border-[#E2E8F0] text-[#111827] font-bold text-base flex items-center gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-[#166534] shrink-0" />
                <span>衛福部 2022–2026 指引</span>
              </button>

              {/* Project Spec */}
              <button
                type="button"
                onClick={() => runAndClose(onOpenSpec)}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-[#F8FAF8] border-2 border-[#E2E8F0] text-[#111827] font-bold text-base flex items-center gap-3"
              >
                <FileText className="w-5 h-5 text-[#4B5563] shrink-0" />
                <span>專題說明書</span>
              </button>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] text-xs text-[#4B5563] leading-relaxed">
              所有紀錄僅安全保存於本機瀏覽器，僅供自我健康管理與回診參考。
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
