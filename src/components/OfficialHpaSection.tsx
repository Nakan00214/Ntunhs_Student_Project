import React from 'react';
import { HPA_OFFICIAL_DATA } from '../constants/hpaGuidelines';
import { Building2, ShieldCheck, BookOpen, ExternalLink, Award, FileCheck2 } from 'lucide-react';

export const OfficialHpaSection: React.FC = () => {
  return (
    <div id="guidelines-section" className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-700" />
            <h2 className="text-lg font-bold text-slate-900">
              衛生福利部國民健康署（HPA）2022-2026 官方指引與法規標準
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            本系統全數採用中華民國衛生福利部公開之臨床指引、法規規範與國民營養調查統計，確保衛教具醫學實證依據，杜絕造假。
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200">
            驗證年份：2022-2026 年
          </span>
        </div>
      </div>

      {/* Grid of Key Official Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900 mb-1.5">
            <Award className="w-4 h-4 text-teal-600" />
            <span>代謝症候群防治計畫</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            衛福部國健署自 <strong>2022 年 7 月（民國111年）</strong>起全面推動基層診所收案管理，協助民眾透過飲食、運動、減重與戒菸，落實生活型態醫學。
          </p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900 mb-1.5">
            <FileCheck2 className="w-4 h-4 text-teal-600" />
            <span>2022 台灣高血壓指引下修</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            中華民國心臟學會與台灣高血壓學會於 2022 年正式將高血壓診斷標準由 140/90 下修至 <strong>130/80 mmHg</strong>，並全面將「722 居家血壓」定為常規。
          </p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-900 mb-1.5">
            <BookOpen className="w-4 h-4 text-teal-600" />
            <span>盛行率與公共衛生數據</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            國民營養健康調查顯示，臺灣 20-64 歲成人代謝症候群盛行率為 <strong>24.8%</strong>（約每 4 人有 1 人），65 歲以上長者盛行率更達 <strong>50% 以上</strong>。
          </p>
        </div>
      </div>

      {/* Official 5 Criteria Table */}
      <div>
        <h3 className="text-xs font-semibold tracking-wider uppercase text-slate-400 mb-3">
          國健署代謝症候群 5 大危險因子標準對照表（符合 3 項即判定為代謝症候群）
        </h3>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">危險因子項目</th>
                <th className="py-2.5 px-3 font-bold">國健署異常警戒門檻標準</th>
                <th className="py-2.5 px-3 font-bold">臨床生理意涵與致病機轉</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {HPA_OFFICIAL_DATA.metabolicSyndromeCriteria.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                    {item.title}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-rose-700 whitespace-nowrap">
                    {'standard' in item ? item.standard : `男 ${item.standardMale} / 女 ${item.standardFemale}`}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 leading-relaxed">
                    {item.rationale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Free Adult Preventive Health Screening Information */}
      <div className="p-4 rounded-lg bg-teal-50/60 border border-teal-200/80">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-4 h-4 text-teal-700" />
          <h3 className="text-xs font-bold text-teal-900">
            衛福部「成人預防保健服務」公費免費健康檢查資格（2025 年新制）
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-teal-950 mb-2">
          <div className="bg-white/80 p-2 rounded border border-teal-100">
            <strong>30 ~ 39 歲民眾：</strong> 每 5 年提供一次免費健檢（2025 新制）。
          </div>
          <div className="bg-white/80 p-2 rounded border border-teal-100">
            <strong>40 ~ 64 歲民眾：</strong> 每 3 年提供一次免費健檢。
          </div>
          <div className="bg-white/80 p-2 rounded border border-teal-100">
            <strong>65 歲以上長者 / 55 歲以上原住民：</strong> 每年提供一次免費健檢。
          </div>
          <div className="bg-white/80 p-2 rounded border border-teal-100">
            <strong>35 歲以上小兒麻痺患者：</strong> 每年提供一次免費健檢。
          </div>
        </div>
        <p className="text-[11px] text-teal-800">
          {HPA_OFFICIAL_DATA.freeAdultScreening.serviceItems}
        </p>
      </div>

      {/* Official Bibliography & Reference Citations */}
      <div className="pt-2 text-[11px] text-slate-400 space-y-1">
        <div className="font-semibold text-slate-500">官方參考文獻與法規出處：</div>
        <div>1. 衛生福利部國民健康署：《代謝症候群防治計畫照護流程與生活習慣指導手冊》（2022 年 7 月發行）。</div>
        <div>2. 衛生福利部國民健康署：國民營養健康調查（NAHSIT 2017-2020、2021-2024）。</div>
        <div>3. 台灣高血壓學會（THS）與中華民國心臟學會（TSOC）：《2022 台灣高血壓治療指引》（Acta Cardiologica Sinica 2022）。</div>
        <div>4. 衛生福利部：成人健康體位標準及代謝症候群臨床判定準則公告。</div>
      </div>
    </div>
  );
};
