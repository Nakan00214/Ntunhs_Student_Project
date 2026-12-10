import React from 'react';
import { X, FileText } from 'lucide-react';

interface ProjectSpecModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectSpecModal: React.FC<ProjectSpecModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04060F]/80 backdrop-blur-xs overflow-y-auto no-print"
      onClick={onClose}
    >
      <div
        className="journal-sheet rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 bg-[#141B37]/95 backdrop-blur-md px-6 py-4 border-b-2 border-[#26325C] flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#103527] border border-[#38D98A] text-[#6CF0AD] rounded-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-base font-bold text-[#F7C352]">
                115學年度 個人專題構想說明書（企劃文件）
              </h2>
              <div className="text-xs text-[#93A0C8]">
                HealthVibe 紅字解析器 · 2026 全國 AI 專題創意競賽
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉專題說明書"
            className="p-1.5 rounded-md text-[#93A0C8] hover:text-[#FFF7DF] hover:bg-[#1E2A54] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-8 text-[#CBD3EC] text-xs sm:text-sm leading-relaxed">
          {/* Metadata Table */}
          <div className="overflow-x-auto border-2 border-[#314174] rounded-lg">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-[#26325C]">
                <tr className="bg-[#0D1329]">
                  <th className="py-2.5 px-4 font-bold text-[#F7C352] w-1/4">所屬學系 / 專業領域</th>
                  <td className="py-2.5 px-4 text-[#FFF7DF] w-1/4">健康管理系（預防醫學、慢性病健康促進與數位衛教溝通）</td>
                  <th className="py-2.5 px-4 font-bold text-[#F7C352] w-1/4">目標競賽組別</th>
                  <td className="py-2.5 px-4 font-semibold text-[#6CF0AD] w-1/4">2026 全國 AI 專題創意競賽 — 一般專題類</td>
                </tr>
                <tr className="bg-[#121934]">
                  <th className="py-2.5 px-4 font-bold text-[#F7C352]">專題作品名稱</th>
                  <td className="py-2.5 px-4 font-bold text-[#FFE599]">HealthVibe 紅字解析器</td>
                  <th className="py-2.5 px-4 font-bold text-[#F7C352]">開發技術模式</th>
                  <td className="py-2.5 px-4 text-[#CBD3EC]">Vibe Coding（AI 協作敏捷開發 Web App）</td>
                </tr>
                <tr className="bg-[#0D1329]">
                  <th className="py-2.5 px-4 font-bold text-[#F7C352]">提案日期</th>
                  <td className="py-2.5 px-4 text-[#CBD3EC]" colSpan={3}>2026 年 11 月</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h3 className="font-editorial text-base font-bold text-[#FFF7DF] flex items-center gap-2 pb-1.5 border-b border-[#26325C]">
              <span className="w-2 h-2 rounded-xs bg-[#38D98A]" />
              <span>一、創作動機與目的（挖掘真實健康管理痛點與定義產品願景）</span>
            </h3>

            <div className="well-inset p-4 rounded-lg space-y-2">
              <div className="font-bold text-[#FFE599]">1.1 背景與現狀痛點</div>
              <ul className="list-disc list-inside space-y-1.5 text-[#CBD3EC] pl-1">
                <li>
                  <strong className="text-[#FFF7DF]">生硬數據難以理解臨床機轉：</strong>傳統紙本健檢報告或健康存摺僅列檢驗數值與標準區間，民眾不懂單一紅字背後的生理意義（如空腹血糖偏高代表胰島素阻抗），更不理解多項指標異常的交互危害。
                </li>
                <li>
                  <strong className="text-[#FFF7DF]">跨指標慢性病風險遭到忽視：</strong>許多亞健康族群血壓、血糖、血脂處於「臨界偏高」，看似單一無症狀，但合併腰圍過粗即構成「代謝症候群」，未來罹患糖尿病心血管風險倍增。
                </li>
                <li>
                  <strong className="text-[#FFF7DF]">缺乏個人化生活改善處方：</strong>民眾常陷入「置之不理」或「過度焦慮」兩種極端，不知道下一餐該怎麼吃、每週該如何運動或該掛哪一科門診。
                </li>
              </ul>
            </div>

            <div className="bg-[#103527] p-4 rounded-lg border-2 border-[#38D98A]">
              <div className="font-bold text-[#6CF0AD] mb-1">1.2 一句話產品願景方程式</div>
              <p className="text-[#D6FDE8] italic">
                「因為傳統健檢報告充斥艱澀醫學縮寫與單向紅字警示，缺乏白話解讀與跨指標綜合風險評估，導致民眾輕忽代謝症候群與三高慢性病早期警訊，所以 HealthVibe 幫助一般民眾、職場亞健康族群與社區長者看懂健檢紅字意義，並獲得個人化的飲食、運動與就醫改善指南。」
              </p>
            </div>

            <div>
              <div className="font-bold text-[#FFF7DF] mb-1">1.3 創作目的與健管跨域價值</div>
              <p className="text-[#CBD3EC]">
                本專題結合健康管理系之「慢性病防治、健康風險評估與健康促進衛教」專業知識，並運用 Vibe Coding 敏捷精神，快速打造出輕量化、高互動性、高隱私的 Web App。
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h3 className="font-editorial text-base font-bold text-[#FFF7DF] flex items-center gap-2 pb-1.5 border-b border-[#26325C]">
              <span className="w-2 h-2 rounded-xs bg-[#38D98A]" />
              <span>二、作品描述與特色說明（三大核心創新特色）</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-lg well-inset">
                <div className="font-bold text-[#FFE599] mb-1">1. 多維度動態風險雷達</div>
                <p className="text-xs text-[#CBD3EC]">
                  擺脫單一數值死板對照，整合腰圍、血壓、血糖、三酸甘油酯與好膽固醇五大指標，一眼看清自身與安全門檻距離。
                </p>
              </div>

              <div className="p-4 rounded-lg well-inset">
                <div className="font-bold text-[#FFE599] mb-1">2. 白話醫學轉譯與生活處方</div>
                <p className="text-xs text-[#CBD3EC]">
                  以生動比喻（如「血液多餘油滴」、「血管清道夫」）化解艱澀醫學，動態派發一日三餐替換、得舒飲食（DASH）與 722 居家量測表。
                </p>
              </div>

              <div className="p-4 rounded-lg well-inset">
                <div className="font-bold text-[#FFE599] mb-1">3. 輕量敏捷與零門檻隱私</div>
                <p className="text-xs text-[#CBD3EC]">
                  所有數據於瀏覽器端即時計算，不蒐集個資，支援長者大字體模式，可一鍵匯出 Markdown 專屬健康處方箋。
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h3 className="font-editorial text-base font-bold text-[#FFF7DF] flex items-center gap-2 pb-1.5 border-b border-[#26325C]">
              <span className="w-2 h-2 rounded-xs bg-[#38D98A]" />
              <span>三、同質性作品比較矩陣與市場定位</span>
            </h3>

            <div className="overflow-x-auto border-2 border-[#314174] rounded-lg">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#0D1329] text-[#FFF7DF]">
                    <th className="py-2.5 px-3 font-bold">比較項目</th>
                    <th className="py-2.5 px-3 font-bold text-[#93A0C8]">傳統紙本報告 / 健康存摺</th>
                    <th className="py-2.5 px-3 font-bold text-[#93A0C8]">一般網路搜尋 / 衛教文章</th>
                    <th className="py-2.5 px-3 font-bold text-[#6CF0AD] bg-[#103527]">本專題作品：HealthVibe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26325C] bg-[#111834]">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FFF7DF]">資訊呈現與互動性</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">靜態表格與專業縮寫，僅上下箭頭</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">碎片化文字，易產生資訊焦慮</td>
                    <td className="py-2.5 px-3 font-semibold text-[#D6FDE8] bg-[#103527]/50">動態風險儀表板與三級燈號，數字轉為直覺圖表</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FFF7DF]">跨指標綜合風險評估</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">各項目獨立陳列，難以自行判斷</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">僅針對單一疾病，無法交叉判讀</td>
                    <td className="py-2.5 px-3 font-semibold text-[#D6FDE8] bg-[#103527]/50">自動整合五大指標，即時計算代謝症候群項數與共病風險</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FFF7DF]">個人化衛教與改善行動</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">罐頭警語（如「請至門診複檢」）</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">通則性常識，缺乏專屬行動清單</td>
                    <td className="py-2.5 px-3 font-semibold text-[#D6FDE8] bg-[#103527]/50">依個人紅字組合動態生成「飲食運動處方箋」與「就醫科別導引」</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#FFF7DF]">開發與維護成本</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">需串接大型 HIS 系統，龐大耗時</td>
                    <td className="py-2.5 px-3 text-[#93A0C8]">內容分散，缺乏結構化工具</td>
                    <td className="py-2.5 px-3 font-semibold text-[#D6FDE8] bg-[#103527]/50">運用 Vibe Coding 敏捷開發，輕量免安裝、高隱私零障礙</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 */}
          <section className="well-inset p-4 rounded-lg">
            <div className="font-bold text-[#FFE599] mb-2">3.2 Vibe Coding 實踐可行性與預期效益</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#CBD3EC]">
              <div>
                <strong className="block text-[#FFF7DF] mb-0.5">痛點真實性：</strong>
                切中台灣成人近三成罹患代謝症候群卻不自知的公衛痛點，解決看懂紅字的真實困擾。
              </div>
              <div>
                <strong className="block text-[#FFF7DF] mb-0.5">Vibe 實踐可行性：</strong>
                採用國健署公開臨床數值準則，確保醫療衛教安全性，不涉及違法診斷，100% 可行。
              </div>
              <div>
                <strong className="block text-[#FFF7DF] mb-0.5">跨域與創新價值：</strong>
                健康管理專業轉譯 × 數位互動前端，打造可實際應用於社區篩檢站與家庭自我照護的創新工具。
              </div>
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-[#141B37]/95 backdrop-blur-md px-6 py-3 border-t-2 border-[#26325C] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-white rpg-btn-emerald rounded-md transition-all"
          >
            關閉視窗
          </button>
        </div>
      </div>
    </div>
  );
};
