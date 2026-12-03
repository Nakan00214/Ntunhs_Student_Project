import React from 'react';
import { Activity, Printer, FileText, Type, Sparkles } from 'lucide-react';

interface HeaderProps {
  seniorMode: boolean;
  onToggleSeniorMode: () => void;
  onOpenProjectSpec: () => void;
  onPrintReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  seniorMode,
  onToggleSeniorMode,
  onOpenProjectSpec,
  onPrintReport,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-3.5 no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center text-white shadow-sm">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <a href="#top" className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              HealthVibe <span className="text-teal-700 font-semibold">紅字解析器</span>
            </a>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              衛福部國健署指引 · 代謝症候群與三高白話轉譯
            </span>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#input-section" className="hover:text-teal-700 transition-colors whitespace-nowrap">
            健檢數據輸入
          </a>
          <a href="#radar-section" className="hover:text-teal-700 transition-colors whitespace-nowrap">
            風險雷達
          </a>
          <a href="#breakdown-section" className="hover:text-teal-700 transition-colors whitespace-nowrap">
            白話機轉解讀
          </a>
          <a href="#prescription-section" className="hover:text-teal-700 transition-colors whitespace-nowrap">
            個人化處方箋
          </a>
          <a href="#guidelines-section" className="hover:text-teal-700 transition-colors whitespace-nowrap">
            衛福部指引依據
          </a>
        </nav>

        {/* Zone 3: Actions & Senior Mode Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSeniorMode}
            title="切換長者大字體模式"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all flex items-center gap-1.5 whitespace-nowrap ${
              seniorMode
                ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>{seniorMode ? '大字體模式：已開啟' : '長者大字體'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProjectSpec}
            className="hidden md:flex px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors items-center gap-1.5 whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>專題企劃書</span>
          </button>

          <button
            type="button"
            onClick={onPrintReport}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>匯出 / 列印處方箋</span>
          </button>
        </div>
      </div>
    </header>
  );
};
