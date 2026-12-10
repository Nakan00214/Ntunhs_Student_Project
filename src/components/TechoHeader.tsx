import React from 'react';
import { FileDown, Sparkles, Type, FileText, BookHeart, ClipboardList } from 'lucide-react';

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
    <header className="sticky top-0 z-40 bg-[#FAF5EE]/95 backdrop-blur-md border-b-2 border-[#EADFC9] px-2.5 sm:px-8 py-2 sm:py-3 no-print">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-1.5 sm:gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onChangeSection('logbook')}
          className="flex items-center gap-1.5 sm:gap-2.5 text-left group min-h-[40px] sm:min-h-[44px] min-w-0 shrink"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#7BA23F] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
            <span className="text-base sm:text-xl leading-none">🌸</span>
          </div>
          <div className="min-w-0">
            <div className="text-sm sm:text-lg font-black tracking-tight text-[#3E3228] whitespace-nowrap leading-tight">
              HealthVibe <span className="text-[#7BA23F]">手帳</span>
            </div>
            <p className="text-xs text-[#8A7968] hidden md:block leading-tight mt-0.5">
              每日血糖血壓本 · 衛福部國健署指引
            </p>
          </div>
        </button>

        {/* Center Primary Section Switcher (Desktop & Tablet) */}
        <div className="hidden md:flex items-center gap-1.5 bg-white/90 p-1 rounded-2xl border-2 border-[#EADFC9] shadow-2xs shrink-0">
          <button
            type="button"
            onClick={() => onChangeSection('logbook')}
            className={`px-3.5 py-2 text-sm font-black rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'logbook'
                ? 'bg-[#7BA23F] text-white shadow-2xs'
                : 'text-[#6B5A4B] hover:text-[#3E3228] hover:bg-[#FAF5EE]'
            }`}
          >
            <BookHeart className="w-4 h-4 shrink-0" />
            <span>每日血糖血壓本</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('analyzer')}
            className={`px-3.5 py-2 text-sm font-black rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'analyzer'
                ? 'bg-[#7BA23F] text-white shadow-2xs'
                : 'text-[#6B5A4B] hover:text-[#3E3228] hover:bg-[#FAF5EE]'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>健檢紅字解析</span>
          </button>
        </div>

        {/* Right Actions - Compact on narrow screens, 44px on sm+ */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {activeSection === 'analyzer' && (
            <button
              type="button"
              onClick={onOpenPresets}
              className="min-h-[40px] sm:min-h-[44px] px-2 sm:px-3 text-xs sm:text-sm font-black text-[#5A7A3A] bg-[#E2EAC8] hover:bg-[#D4E2B5] rounded-xl border border-[#C3D899] transition-colors flex items-center gap-1 whitespace-nowrap"
              title="一秒載入常見生活案例"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>案例</span>
            </button>
          )}

          {/* Senior Font Mode */}
          <button
            type="button"
            onClick={onToggleSeniorMode}
            title="切換長者大字體模式"
            aria-label="切換長者大字體模式"
            className={`min-h-[40px] sm:min-h-[44px] px-2 sm:px-3 text-xs sm:text-sm font-black rounded-xl border-2 transition-all flex items-center gap-1 whitespace-nowrap ${
              seniorMode
                ? 'bg-[#FFF3D2] text-[#C87624] border-[#F6C555] shadow-2xs'
                : 'bg-white hover:bg-[#FAF5EE] text-[#6B5A4B] border-[#EADFC9]'
            }`}
          >
            <Type className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>{seniorMode ? '大字中' : '大字'}</span>
          </button>

          {/* Guidelines (Desktop) */}
          <button
            type="button"
            onClick={onOpenGuidelines}
            className="hidden lg:flex min-h-[44px] px-3 text-sm font-bold text-[#6B5A4B] hover:text-[#3E3228] bg-white hover:bg-[#FAF5EE] rounded-xl border border-[#EADFC9] transition-colors items-center gap-1.5 whitespace-nowrap"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>衛福部標準</span>
          </button>

          {/* Export Markdown Report */}
          <button
            type="button"
            onClick={onPrintReport}
            title="匯出 Markdown (.md) 回診報告"
            aria-label="匯出 Markdown 回診報告"
            className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] sm:px-3.5 text-sm font-black text-white bg-[#E08A9E] hover:bg-[#CE758A] rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">匯出 MD</span>
          </button>
        </div>
      </div>
    </header>
  );
};
