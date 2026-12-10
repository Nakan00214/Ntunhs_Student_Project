import React from 'react';
import {
  FileDown,
  Sparkles,
  Type,
  ShieldCheck,
  BookHeart,
  ClipboardList,
} from 'lucide-react';

export type MainSection = 'logbook' | 'analyzer';

interface TechoHeaderProps {
  activeSection: MainSection;
  onChangeSection: (section: MainSection) => void;
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  onOpenPresets: () => void;
  onOpenGuidelines: () => void;
  onPrintReport: () => void;
}

export const TechoHeader: React.FC<TechoHeaderProps> = ({
  activeSection,
  onChangeSection,
  seniorMode,
  onToggleSeniorMode,
  onOpenPresets,
  onOpenGuidelines,
  onPrintReport,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E6]/92 backdrop-blur-md border-b border-[#E5DBC6] px-3 sm:px-8 py-2.5 sm:py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-6">
        {/* Bespoke Botanical Emblem + Editorial Brand */}
        <button
          type="button"
          onClick={() => onChangeSection('logbook')}
          className="flex items-center gap-2 sm:gap-3 text-left group min-h-[42px] min-w-0 shrink"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#5B8A37] to-[#3E6422] text-[#FFFDF9] flex items-center justify-center shadow-[0_3px_10px_-2px_rgba(78,122,46,0.45)] group-hover:scale-[1.03] transition-transform shrink-0">
            <svg
              viewBox="0 0 28 28"
              className="w-5 h-5 sm:w-5.5 sm:h-5.5"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 23.5C14 23.5 5 18.2 5 11.4C5 8.1 7.5 5.8 10.4 5.8C12.1 5.8 13.4 6.7 14 7.9C14.6 6.7 15.9 5.8 17.6 5.8C20.5 5.8 23 8.1 23 11.4C23 18.2 14 23.5 14 23.5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 13.5H12L13.4 10.8L15 16L16.5 13.5H18.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-editorial text-[15px] sm:text-lg font-black tracking-tight text-[#2B221B] whitespace-nowrap leading-tight">
              HealthVibe <span className="text-[#4E7A2E]">手帳</span>
            </div>
            <p className="text-[11px] font-medium text-[#786757] hidden md:block leading-tight mt-0.5">
              每日血糖血壓紀錄本 · 國健署衛教基準
            </p>
          </div>
        </button>

        {/* Center Primary Section Switcher (Desktop & Tablet) */}
        <nav
          aria-label="主功能切換"
          className="hidden md:flex items-center gap-1 bg-[#EFE8DA] p-1 rounded-2xl border border-[#E2D6BF] shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeSection('logbook')}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'logbook'
                ? 'bg-[#4E7A2E] text-white shadow-[0_2px_8px_-2px_rgba(78,122,46,0.45)]'
                : 'text-[#5B4C3E] hover:text-[#2B221B] hover:bg-[#FFFDF9]/70'
            }`}
          >
            <BookHeart className="w-4 h-4 shrink-0" />
            <span>每日血糖血壓本</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('analyzer')}
            className={`px-4 py-2 text-sm font-bold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'analyzer'
                ? 'bg-[#4E7A2E] text-white shadow-[0_2px_8px_-2px_rgba(78,122,46,0.45)]'
                : 'text-[#5B4C3E] hover:text-[#2B221B] hover:bg-[#FFFDF9]/70'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>健檢紅字解析</span>
          </button>
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {activeSection === 'analyzer' && (
            <button
              type="button"
              onClick={onOpenPresets}
              aria-label="載入示範健檢案例"
              className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3 text-xs sm:text-sm font-bold text-[#3B5E22] bg-[#E7F0DC] hover:bg-[#DAE8C8] rounded-xl border border-[#BED4A4] transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
              title="載入示範健檢案例"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">案例</span>
            </button>
          )}

          {/* Senior Font Mode */}
          <button
            type="button"
            onClick={onToggleSeniorMode}
            title="切換長者大字體模式"
            aria-label="切換長者大字體模式"
            aria-pressed={seniorMode}
            className={`min-h-[40px] sm:min-h-[42px] px-2 sm:px-3 text-xs sm:text-sm font-bold rounded-xl border transition-all flex items-center gap-1 whitespace-nowrap ${
              seniorMode
                ? 'bg-[#FFF4DF] text-[#9E520B] border-[#E7B55D] shadow-2xs'
                : 'bg-[#FFFDF9] hover:bg-[#FAF5EB] text-[#5B4C3E] border-[#DFD4BE]'
            }`}
          >
            <Type className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">大字</span>
            <span className="hidden sm:inline">{seniorMode ? '大字中' : '大字'}</span>
          </button>

          {/* Guidelines (Desktop) */}
          <button
            type="button"
            onClick={onOpenGuidelines}
            className="hidden lg:flex min-h-[42px] px-3 text-sm font-bold text-[#5B4C3E] hover:text-[#2B221B] bg-[#FFFDF9] hover:bg-[#FAF5EB] rounded-xl border border-[#DFD4BE] transition-colors items-center gap-1.5 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-[#4E7A2E] shrink-0" />
            <span>國健署指引</span>
          </button>

          {/* Export Markdown Report */}
          <button
            type="button"
            onClick={onPrintReport}
            title="匯出 Markdown (.md) 回診報告"
            aria-label="匯出 Markdown 回診報告"
            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3.5 text-sm font-bold text-white bg-[#C23B55] hover:bg-[#A82E46] rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-[0_2px_8px_-2px_rgba(194,59,85,0.4)] whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">匯出 MD</span>
          </button>
        </div>
      </div>
    </header>
  );
};
