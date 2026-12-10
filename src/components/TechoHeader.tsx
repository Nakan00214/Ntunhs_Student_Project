import React from 'react';
import {
  FileDown,
  Sparkles,
  Type,
  ShieldCheck,
  Swords,
  ScrollText,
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
    <header className="sticky top-0 z-40 bg-[#0D1226]/95 backdrop-blur-md border-b-2 border-[#E4BE64]/70 shadow-[0_4px_0_#05070F] px-3 sm:px-6 py-2.5">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-5">
        {/* 100% Original 16-Bit Pixel Shield & Heart Emblem + RPG Guild Brand */}
        <button
          type="button"
          onClick={() => onChangeSection('logbook')}
          className="flex items-center gap-2 sm:gap-3 text-left group min-h-[42px] min-w-0 shrink"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-gradient-to-b from-[#2A3B73] to-[#162044] border-2 border-[#F7C352] shadow-[2px_2px_0_#05070F] flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
            {/* Original 12x12 pixel-grid shield + glowing emerald heart SVG */}
            <svg
              viewBox="0 0 12 12"
              className="w-6 h-6"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <rect x="2" y="1" width="8" height="1" fill="#F7C352" />
              <rect x="1" y="2" width="10" height="5" fill="#1F2E5C" />
              <rect x="2" y="7" width="8" height="2" fill="#1F2E5C" />
              <rect x="3" y="9" width="6" height="1" fill="#1F2E5C" />
              <rect x="5" y="10" width="2" height="1" fill="#F7C352" />
              {/* Pixel Heart inside Shield */}
              <rect x="3" y="3" width="2" height="2" fill="#FF5C77" />
              <rect x="7" y="3" width="2" height="2" fill="#FF5C77" />
              <rect x="3" y="5" width="6" height="2" fill="#FF5C77" />
              <rect x="4" y="7" width="4" height="1" fill="#FF5C77" />
              <rect x="5" y="8" width="2" height="1" fill="#FF5C77" />
              {/* Pixel glint */}
              <rect x="4" y="4" width="1" height="1" fill="#FFF4D6" />
            </svg>
          </div>
          <div className="min-w-0 overflow-hidden">
            <div className="font-pixel text-[11px] sm:text-base font-bold tracking-normal sm:tracking-wide text-[#FFF7DF] truncate leading-tight">
              HealthVibe{' '}
              <span
                className={`text-[#F7C352] ${
                  activeSection === 'analyzer' ? 'hidden sm:inline' : ''
                }`}
              >
                RPG
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#93A0C8] hidden md:block leading-tight mt-0.5">
              16-Bit 勇者血糖血壓冒險日誌 · 國健署基準
            </p>
          </div>
        </button>

        {/* Center Primary Quest Switcher (Desktop & Tablet) */}
        <nav
          aria-label="主功能切換"
          className="hidden md:flex items-center gap-1.5 bg-[#090D1C] p-1 rounded-lg border-2 border-[#354578] shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeSection('logbook')}
            className={`px-3.5 py-2 text-sm font-bold rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'logbook'
                ? 'rpg-btn-emerald text-white'
                : 'text-[#CBD3EC] hover:text-[#FFF7DF] hover:bg-[#192242]'
            }`}
          >
            <Swords className="w-4 h-4 shrink-0" />
            <span>每日血糖血壓本</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeSection('analyzer')}
            className={`px-3.5 py-2 text-sm font-bold rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeSection === 'analyzer'
                ? 'rpg-btn-emerald text-white'
                : 'text-[#CBD3EC] hover:text-[#FFF7DF] hover:bg-[#192242]'
            }`}
          >
            <ScrollText className="w-4 h-4 shrink-0" />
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
              className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3 text-xs sm:text-sm font-bold rounded-md rpg-btn-gold transition-all flex items-center justify-center gap-1 whitespace-nowrap"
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
            className={`min-h-[40px] sm:min-h-[42px] px-2 sm:px-3 text-xs sm:text-sm font-bold rounded-md border-2 transition-all flex items-center gap-1 whitespace-nowrap shadow-[2px_2px_0_#05070F] ${
              seniorMode
                ? 'bg-[#3B2D13] text-[#FFE599] border-[#F7C352]'
                : 'bg-[#171F3D] hover:bg-[#212C54] text-[#CBD3EC] border-[#3F518A]'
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
            className="hidden lg:flex min-h-[42px] px-3 text-sm font-bold text-[#CBD3EC] hover:text-[#FFF7DF] bg-[#171F3D] hover:bg-[#212C54] rounded-md border-2 border-[#3F518A] shadow-[2px_2px_0_#05070F] transition-colors items-center gap-1.5 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-[#38D98A] shrink-0" />
            <span>國健署指引</span>
          </button>

          {/* Export Markdown Scroll */}
          <button
            type="button"
            onClick={onPrintReport}
            title="匯出 Markdown (.md) 回診卷軸"
            aria-label="匯出 Markdown 回診報告"
            className="min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:px-3.5 text-sm font-bold rounded-md rpg-btn-crimson transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">匯出 MD</span>
          </button>
        </div>
      </div>
    </header>
  );
};
