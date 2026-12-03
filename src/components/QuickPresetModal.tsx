import React from 'react';
import { PRESET_CASES } from '../constants/presets';
import { HealthInputs } from '../types/health';
import { X, ArrowRight } from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-7 border-t-2 sm:border-2 border-[#E8E2D5] shadow-xl techo-paper max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="w-10 h-1.5 bg-[#DFD3BC] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#F2ECE0] mb-4">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">✨</span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#3E3228]">
                1 秒載入常見生活案例
              </h2>
              <p className="text-xs sm:text-sm text-[#7D6B58] mt-0.5">
                選擇典型健檢報告情境，立即體驗評估與生活處方
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉案例視窗"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-xl text-[#8A7968] hover:text-[#3E3228] hover:bg-[#FAF5EE] flex items-center justify-center shrink-0"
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
              className="w-full text-left p-4 rounded-2xl bg-[#FAF5EE] hover:bg-[#F3EFE6] active:scale-[0.99] border-2 border-[#EBE4D8] hover:border-[#C3D899] transition-all flex items-center justify-between gap-3 group"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="text-2xl shrink-0 mt-0.5">{icons[idx] || '📝'}</span>
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-black text-[#3E3228] leading-snug">
                    {preset.title}
                  </div>
                  <div className="text-xs text-[#4B682E] font-bold mt-0.5">
                    {preset.demographic}
                  </div>
                  <p className="text-xs sm:text-sm text-[#6B5A4B] mt-1 leading-relaxed">
                    {preset.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-[#5A7A3A] group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-5 h-5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
