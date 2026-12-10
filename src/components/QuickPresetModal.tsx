import React from 'react';
import { PRESET_CASES } from '../constants/presets';
import { HealthInputs } from '../types/health';
import { X, ArrowRight, Sparkles } from 'lucide-react';

interface QuickPresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (presetData: HealthInputs) => void;
}

export const QuickPresetModal: React.FC<QuickPresetModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
}) => {
  if (!isOpen) return null;

  const icons = ['💻', '👔', '👴', '🏃', '🚨'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#04060F]/80 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="journal-sheet rounded-t-2xl sm:rounded-xl max-w-2xl w-full p-5 sm:p-7 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#425592] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3 pb-3.5 border-b-2 border-[#26325C] mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md rpg-btn-gold flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-base sm:text-lg font-bold text-[#F7C352]">
                1 秒載入公會冒險案例
              </h2>
              <p className="text-xs sm:text-sm text-[#93A0C8] mt-0.5">
                選擇典型健檢報告情境，立即體驗評估與補血生活處方
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉案例視窗"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-md text-[#93A0C8] hover:text-[#FFF7DF] hover:bg-[#1E2A54] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {PRESET_CASES.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSelectPreset(preset.data);
                onClose();
              }}
              className="w-full text-left p-4 rounded-lg well-inset hover:border-[#F7C352] active:translate-y-0.5 transition-all flex items-center justify-between gap-3 group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="text-2xl shrink-0 mt-0.5">{icons[idx] || '📝'}</span>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-[#FFF7DF] leading-snug">
                    {preset.title}
                  </div>
                  <div className="text-xs text-[#6CF0AD] font-bold mt-0.5">
                    {preset.demographic}
                  </div>
                  <p className="text-xs sm:text-sm text-[#CBD3EC] mt-1 leading-relaxed">
                    {preset.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-[#F7C352] group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-5 h-5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
