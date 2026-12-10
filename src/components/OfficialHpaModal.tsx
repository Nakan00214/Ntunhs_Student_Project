import React from 'react';
import { HPA_OFFICIAL_DATA } from '../constants/hpaGuidelines';
import { X, Building2, ShieldCheck, Award, FileCheck2, BookOpen } from 'lucide-react';

interface OfficialHpaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OfficialHpaModal: React.FC<OfficialHpaModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#04060F]/80 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="journal-sheet rounded-t-2xl sm:rounded-xl max-w-3xl w-full p-5 sm:p-8 max-h-[88vh] overflow-y-auto space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#425592] rounded-full mx-auto mb-1 sm:hidden" />

        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#26325C]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md rpg-btn-emerald text-white flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-base sm:text-lg font-bold text-[#F7C352] leading-snug">
                衛生福利部國民健康署 2022–2026 官方標準
              </h2>
              <div className="text-xs sm:text-sm text-[#93A0C8]">
                中華民國官方臨床數據驗證 · 杜絕虛假標記
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉指引視窗"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 rounded-md text-[#93A0C8] hover:text-[#FFF7DF] hover:bg-[#1E2A54] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Core Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="p-4 rounded-lg well-inset">
            <div className="font-bold text-[#6CF0AD] mb-1.5 flex items-center gap-1.5">
              <Award className="w-4 h-4 shrink-0" />
              <span>代謝症候群防治計畫</span>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed">
              衛福部國健署自 2022 年 7 月起推動全國基層診所收案管理，協助民眾透過飲食與運動改善紅字。
            </p>
          </div>

          <div className="p-4 rounded-lg well-inset">
            <div className="font-bold text-[#6CF0AD] mb-1.5 flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 shrink-0" />
              <span>2022 台灣高血壓指引</span>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed">
              中華民國心臟學會將高血壓標準修訂為 130/80 mmHg，並確立居家「722 原則」為標準量測法。
            </p>
          </div>

          <div className="p-4 rounded-lg well-inset">
            <div className="font-bold text-[#6CF0AD] mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>盛行率真實統計</span>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed">
              臺灣 20–64 歲成人代謝症候群盛行率為 24.8%（約每 4 人有 1 人），65 歲以上突破 50%。
            </p>
          </div>
        </div>

        {/* Mobile Stacked Cards for 5 Criteria */}
        <div className="space-y-2.5 md:hidden">
          {HPA_OFFICIAL_DATA.metabolicSyndromeCriteria.map((c) => (
            <div key={c.id} className="p-4 rounded-lg well-inset">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                <span className="text-sm font-bold text-[#FFF7DF]">{c.title}</span>
                <span className="text-sm font-clinical font-bold text-[#FF8FA3]">
                  {'standard' in c
                    ? c.standard
                    : `男 ${c.standardMale} / 女 ${c.standardFemale}`}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#CBD3EC] leading-relaxed">{c.rationale}</p>
            </div>
          ))}
        </div>

        {/* Desktop Table for 5 Criteria */}
        <div className="hidden md:block overflow-x-auto border-2 border-[#314174] rounded-lg">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#0D1329] text-[#F7C352] border-b-2 border-[#314174]">
                <th className="p-3 font-bold">危險因子項目</th>
                <th className="p-3 font-bold">國健署異常警戒門檻標準</th>
                <th className="p-3 font-bold">臨床生理意涵</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26325C] text-[#CBD3EC] bg-[#111834]">
              {HPA_OFFICIAL_DATA.metabolicSyndromeCriteria.map((c) => (
                <tr key={c.id}>
                  <td className="p-3 font-bold text-[#FFF7DF] whitespace-nowrap">{c.title}</td>
                  <td className="p-3 font-clinical font-bold text-[#FF8FA3] whitespace-nowrap">
                    {'standard' in c
                      ? c.standard
                      : `男 ${c.standardMale} / 女 ${c.standardFemale}`}
                  </td>
                  <td className="p-3 leading-relaxed">{c.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Free Adult Health Checkup */}
        <div className="p-4 rounded-lg bg-[#103527] border-2 border-[#38D98A] text-sm text-[#D6FDE8] space-y-1.5">
          <div className="font-bold text-[#6CF0AD] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#38D98A] shrink-0" />
            <span>衛福部公費免費成人健檢權益（2025 新制）：</span>
          </div>
          <div>• {HPA_OFFICIAL_DATA.freeAdultScreening.eligibility0}</div>
          <div>• {HPA_OFFICIAL_DATA.freeAdultScreening.eligibility1}</div>
          <div>• {HPA_OFFICIAL_DATA.freeAdultScreening.eligibility2}</div>
          <div>• {HPA_OFFICIAL_DATA.freeAdultScreening.eligibility3}</div>
          <div className="text-xs sm:text-sm text-[#9BF8C8] pt-1">
            {HPA_OFFICIAL_DATA.freeAdultScreening.serviceItems}
          </div>
        </div>

        <div className="text-xs text-[#93A0C8] pt-2 border-t border-[#26325C] leading-relaxed">
          文獻出處：衛生福利部國民健康署《代謝症候群防治計畫指導手冊》、2025 成人預防保健服務新制、2022 台灣高血壓治療指引、國民營養健康調查。
        </div>
      </div>
    </div>
  );
};
