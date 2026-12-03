import React from 'react';
import { ShieldCheck, HeartPulse, Sparkles, UserCheck, AlertCircle } from 'lucide-react';
import { PRESET_CASES } from '../constants/presets';
import { HealthInputs } from '../types/health';

interface HeroSectionProps {
  currentPresetId: string | null;
  onSelectPreset: (presetData: HealthInputs, presetId: string) => void;
  onOpenProjectSpec: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentPresetId,
  onSelectPreset,
  onOpenProjectSpec,
}) => {
  return (
    <section className="bg-gradient-to-b from-teal-50/60 via-slate-50/40 to-white pt-8 pb-10 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Academic & Contest Metadata Tag Strip */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-600 mb-4">
          <span className="font-semibold text-teal-800">115學年度「生成式 AI 與程式實作」個人專題</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>目標競賽：2026 全國 AI 專題創意競賽 — 一般專題類</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>所屬專業：健康管理系（預防醫學與數位衛教）</span>
          <button
            onClick={onOpenProjectSpec}
            className="text-teal-700 hover:text-teal-900 font-medium underline underline-offset-2 ml-auto"
          >
            查看專題說明書與比較矩陣
          </button>
        </div>

        {/* Main Headline & Value Prop */}
        <div className="max-w-4xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
            看懂健檢紅字生理機轉，掌握代謝症候群逆轉黃金期
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
            依據衛生福利部國民健康署最新國民營養健康調查，台灣 20 至 64 歲成人約每 4 人就有 1 人罹患代謝症候群。
            系統內建國健署臨床判讀準則，即時將生硬的生化數字轉譯為白話故事與五角風險雷達，並依個人異常組合動態派發得舒飲食（DASH）與居家 722 血壓運動處方。
          </p>

          {/* Key Trust Signals */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs sm:text-sm text-slate-600 mb-8">
            <div className="flex items-center gap-2 text-teal-800 font-medium">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              <span>100% 國健署 2022-2026 臨床指引確切數據</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <HeartPulse className="w-4 h-4 text-rose-500" />
              <span>五大核心指標交叉評估 · 拒絕單一數值焦慮</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>瀏覽器純前端運算 · 無須註冊 · 高隱私保障</span>
            </div>
          </div>
        </div>

        {/* Clinical Case Presets Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-900">
                一鍵載入典型臨床個案（快速體驗判讀）：
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              點擊不同族群案例，即時觀測五角風險雷達與白話生活處方變化
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {PRESET_CASES.map((preset) => {
              const isSelected = currentPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.data, preset.id)}
                  className={`text-left p-3 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50/80 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 truncate mb-1">
                    {preset.title}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-2 leading-tight">
                    {preset.tagline}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
