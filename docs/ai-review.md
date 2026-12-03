# AI 文件與專案交叉檢核紀錄（ai-review.md）

> 本文件記錄本專案在實際 AI 協作迭代過程中的檢核發現、使用者自主決策處置與對應之 Git 提交紀錄。所有已標示「已解決」項目均已完成程式碼實作與本機驗證；未進行之真人試用與專家複核則誠實保留為待完成。

---

## A. 檢核範圍與檢核重點
- 檢核標的：`README.md`、`AGENTS.md`、`docs/requirements.md`、`docs/design.md`、`docs/tasks.md`、`assets/`、`data/mock_cases.json` 與 `src/` 實際程式碼。
- 檢核面向：需求與實作一致性、360px 窄螢幕與大字模式可用性、醫療安全與隱私邊界、過時或無用檔案清理（避免 AI 讀取過多死碼產生幻覺）。

---

## B. 實際檢核發現與自主決策處置

| 編號 | 檢核發現與問題 | 檔案位置 | 判斷與處置方式 | 狀態 / 提交紀錄 |
| :--- | :--- | :--- | :--- | :--- |
| **R01** | `package.json` 仍為範本名稱 `react-example` 且 `esbuild@^0.25.0` 與 `vite@^8.3.0` 產生 `ERESOLVE` 相依衝突，導致 `npm install` 失敗 | `package.json`、`server.ts` | **接受並修正**：更新套件元資訊、升級 `esbuild` 至 `^0.28.0`、修正 `start` 腳本並新增 GitHub Actions CI | 已解決 (`e0a9562`) |
| **R02** | 衛福部公費成人健檢資料缺少 2025 年下修至 30 歲（30–39 歲每 5 年 1 次）及尿酸檢驗新制，且有一處重複錯字 | `src/constants/hpaGuidelines.ts`、`src/components/OfficialHpaModal.tsx` | **接受並補齊**：同步更新 2025 成人預防保健新制與檢驗項目，並修正 `偶發偶發壓力` 錯字 | 已解決 (`e0a9562`) |
| **R03** | 在 Google AI Studio 預覽窗／360px 手機寬度下，血糖 `+5` 按鈕超出卡片邊框、狀態膠囊與「脈搏 (下/分)」異常斷行、健檢分頁頂部列印鈕被擠出畫面 | `src/components/DailyLogbookView.tsx`、`src/components/TechoHeader.tsx`、`src/index.css` | **接受並修正**：改用 5 欄自適應 Grid、雙層置中血壓脈搏標籤、隱藏原生數字輸入框箭頭偏移，並以 Playwright 實測四個分頁（含大字模式）皆為 0 水平溢位 | 已解決 (`92d7cb6`) |
| **R04** | 前景介面出現「540 句不重複鼓勵語庫」等冗餘系統自介字眼，且使用者打卡後不易立即看到剛剛儲存的紀錄 | `src/components/DailyLogbookView.tsx`、`src/components/CelebrationModal.tsx`、`src/App.tsx` | **依使用者決策修正**：移除所有前景語庫數量與編號文字（背景仍靜默運作不重複引擎）；表單下方常駐「我的血糖血壓紀錄本」、分頁改名「紀錄本 (N)」、慶賀彈窗增加「查看我的紀錄本」按鈕 | 已解決 (`80a74c5`) |
| **R05** | 作為紙本血糖血壓本替代工具，若填錯時間或數值時缺少修改過往紀錄的機制 | `src/components/EditLogModal.tsx`、`src/components/DailyLogbookView.tsx`、`src/App.tsx` | **依使用者決策新增**：建立 `EditLogModal`，支援修改日期、時間、時段、血糖、血壓、脈搏、標籤與備註並自動重排與重算趨勢，通過 360px 端對端測試 | 已解決 (`038c306`) |
| **R06** | 靜態匯入圖掃描發現 8 個舊版 v1 元件（約 74 KB）與 1 個過期 `bun.lock`（69 KB）及未使用的 `autoprefixer` 均未再被引用，留著會讓 AI 全部吃入造成干擾 | `src/components/`（8 個舊檔）、`bun.lock`、`package.json` | **接受並清理**：實測移除 `Header.tsx`、`HealthInputForm.tsx`、`HeroSection.tsx`、`MetabolicRadarChart.tsx`、`MetricCardsGrid.tsx`、`OfficialHpaSection.tsx`、`PrescriptionPlan.tsx`、`RiskOverviewCard.tsx` 與 `bun.lock` 後，`tsc --noEmit` 與 `vite build` 皆通過 | 已解決（本次提交） |
| **R07** | 健檢範例資料僅內嵌於 `.ts` 檔，未依 Gate 2 規範抽離至 `data/mock_cases.json` 並補齊 `docs/` 與 `assets/` | `data/mock_cases.json`、`docs/`、`assets/`、`AGENTS.md` | **接受並整理**：建立單一資料來源 `data/mock_cases.json` 由 `presets.ts` 匯入，並補齊所有 Gate 2 規格與素材清單 | 已解決（本次提交） |
| **R08** | 避免過度擴張範圍：不納入帳號登入、雲端資料庫、真實醫院 HIS 串接、語音辨識，且文件與程式不寫入個人隱私資訊 | `AGENTS.md`、`docs/requirements.md` | **明確排除**：固定寫入非 MVP 邊界與 `AGENTS.md` 開發約束 | 持續遵守 |
| **R09** | 衛教文案、虛構案例與目標族群易用性尚未經專業師長正式複核與真人試用收案 | `assets/references/clinical-content-notes.md`、`docs/tasks.md` T10 | **誠實保留為待完成**：列於 T10，未完成前不宣稱臨床認證或實證成效 | 待完成 |

---

## C. 需求－設計－任務追溯對照表（F → P → T）

| 需求編號 | 對應頁面／資料檔案 | 對應任務 | 驗收證據 |
| :--- | :--- | :--- | :--- |
| **F01 每日血糖血壓快速打卡** | P01；`DailyLogbookView.tsx`、`logbookUtils.ts`、`localStorage` | T01、T02、T06 | 可選 5 時段、微調血糖與血壓脈搏、即時燈號提示、360px 與大字模式 0 溢位 |
| **F02 紀錄本查詢／修改／趨勢／列印** | P01、P02、P05；`EditLogModal.tsx`、`PrintableLogbookReport.tsx` | T07、T08 | 表單下方常駐紀錄本、支援修改過往日期與數值、即時重算趨勢圖與平均數、360px E2E 測試通過 |
| **F03 集章月曆、慶祝動畫、徽章與不重複鼓勵** | P03、P05；`CelebrationModal.tsx`、`encouragements.ts`、`server.ts` | T03、T07 | 打卡觸發櫻花蓋章動畫與徽章解鎖、月曆標示 🐾／🌸、前景無「540 句語庫」多餘文字 |
| **F04 健檢紅字解析器（次分頁）** | P04；`QuizCardDeck.tsx`、`TechoResultView.tsx`、`data/mock_cases.json` | T04、T09 | 5 步驟填寫與 5 組虛構案例可切換、五角星圖與國健署標準一致、可列印 A4 處方箋 |
| **F05 大字模式與國健署 2025 指引** | P01、P04、P05；`TechoHeader.tsx`、`OfficialHpaModal.tsx`、`hpaGuidelines.ts` | T05、T06 | 大字模式全站正常縮放無破版、納入 2025 年 30 歲起公費健檢新制 |
