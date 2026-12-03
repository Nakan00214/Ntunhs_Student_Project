# HealthVibe 紅字解析器 & Ｑ版健康手帳

> **健檢報告白話文解讀與慢性病風險自我評估網 × 每日血糖血壓紀錄手帳**  
> 依據衛生福利部國民健康署（HPA）2022–2026 臨床指引與 2022 台灣高血壓治療指引打造

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ESM-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)

---

## 專題簡介與願景

許多一般民眾、職場亞健康族群與社區長者在拿到成人預防保健或勞工健檢報告時，面對艱澀的英文縮寫（SBP/DBP、AC Sugar、TG、HDL-C、BMI）與單一紅字警語，往往難以理解背後的生理機轉，也容易忽略跨指標累積而成的「代謝症候群」風險。

**HealthVibe 紅字解析器**結合健康管理預防醫學知識與輕量化前端互動設計，將艱澀的健檢數據與日常量測轉化為直覺的視覺圖表、親切的台式白話比喻與個人化生活改善處方，協助民眾從「被動看紅字」轉為「主動管理健康」。

- 📄 **完整專題構想文件**：[HealthVibe 個人專題構想說明書（PDF）](./docs/HealthVibe_%E5%80%8B%E4%BA%BA%E5%B0%88%E9%A1%8C%E6%A7%8B%E6%83%B3%E8%AA%AA%E6%98%8E%E6%9B%B8.pdf)
- 🏆 **對應企劃定位**：115 學年度「生成式 AI 與程式實作」課程專題 ／ 2026 全國 AI 專題創意競賽（一般專題類）

---

## 核心功能模組

### 1. 每日血糖血壓本（HealthVibe Ｑ版健康手帳）

- **快速量測登錄**：支援 5 種量測時段（清晨空腹、餐前、飯後 2 小時、睡前、隨時），可記錄血糖（mg/dL）、收縮壓／舒張壓（mmHg）、脈搏（bpm）、生活標籤與備註。
- **即時燈號判讀與 722 原則**：依據 2022 台灣高血壓治療指引與血糖標準即時標示綠／黃／紅燈，並內建國健署居家血壓「722 原則」提示。
- **連續打卡與成就徽章**：自動計算連續紀錄天數（Streak）、累計天數與多項習慣養成徽章。
- **540+ 句不重複台式暖心鼓勵語庫**：採用洗牌佇列（Shuffle Bag）追蹤已讀 ID，依量測狀態、時段與連勝天數動態派發不重複的Ｑ版吉祥物鼓勵卡片。
- **柴犬 AI 小醫師專屬回饋（選用 Gemini API）**：串接後端 `/api/encourage`，依據當次血糖／血壓數值、連續天數、近期趨勢與備註生成個人化繁體中文暖心鼓勵（若未設定 API Key 仍可完整離線使用內建語庫）。
- **資料主權與回診支援**：資料全部安全儲存於本機瀏覽器 `localStorage`，支援一鍵載入 6 日示範資料、JSON 匯出／匯入備份，以及 A4 友善的回診紀錄表列印。

### 2. 健檢紅字解析器（5 步驟互動風險評估）

- **5 步驟互動填寫卡片**：透過直覺滑桿與輸入介面逐步填寫基本體位、血壓、血糖、血脂與生活習慣，並內建 **5 組台灣常見生活案例**（科技業外食族、企業主管、社區銀髮長者、健康運動青年、高度異常警示者）供一鍵體驗。
- **國健署代謝症候群 5 大指標交叉判讀**：即時計算 BMI 與代謝症候群達成項數（符合 3 項即為紅燈警戒），並呈現糖尿病（6 倍）、高血壓（4 倍）、高血脂（3 倍）、心血管疾病（2 倍）相對風險提示。
- **多維度動態風險雷達圖與白話醫學轉譯**：將生硬數據轉譯為日常比喻（例如三酸甘油酯＝「血液中的多餘油滴」、HDL-C＝「血管清道夫」），一眼看懂各項數值與安全門檻的距離。
- **個人化飲食運動與就醫處方籤**：依個人紅字組合動態生成「得舒飲食（DASH）一日三餐替換建議」、「每週 150 分鐘有氧運動規劃」、「722 居家監測計畫」與「建議就醫科別／回診提問清單」。
- **無障礙長者友善設計**：支援一鍵切換「長者大字體模式」與 A4 個人健康評估處方列印。

---

## 衛生福利部國健署（HPA）判讀標準對照

系統內建之判讀邏輯皆依據中華民國衛生福利部國民健康署公開臨床指引：

| 危險因子項目 | 國健署異常警戒標準（符合 3 項以上判定為代謝症候群） | 關聯潛在風險 |
| :--- | :--- | :--- |
| **腹部肥胖（腰圍）** | 男性 `≥ 90 cm` ／ 女性 `≥ 80 cm`（成人 BMI `≥ 24` 過重、`≥ 27` 肥胖） | 內臟脂肪堆積、胰島素阻抗、脂肪肝 |
| **血壓偏高** | 收縮壓 `≥ 130 mmHg` 或 舒張壓 `≥ 85 mmHg`（或服用降血壓藥） | 高血壓、動脈硬化、腦中風與心血管疾病 |
| **空腹血糖偏高** | 空腹血糖 `≥ 100 mg/dL`（`≥ 126 mg/dL` 高度懷疑糖尿病；或服用降血糖藥） | 第二型糖尿病、微血管／視網膜／腎臟病變 |
| **三酸甘油酯（TG）偏高** | 空腹三酸甘油酯 `≥ 150 mg/dL`（或服用降血脂藥） | 高血脂症、急性胰臟炎、冠狀動脈心臟病 |
| **好膽固醇（HDL-C）偏低** | 男性 `< 40 mg/dL` ／ 女性 `< 50 mg/dL` | 血管保護力不足、動脈粥狀硬化風險上升 |

> **2025 年公費免費成人預防保健新制**：30–39 歲每 5 年 1 次、40–64 歲每 3 年 1 次、65 歲以上長者／55 歲以上原住民／35 歲以上小兒麻痺患者每年 1 次（涵蓋三高、肝腎功能、eGFR 及新增尿酸檢驗）。

---

## 專案結構

```text
Ntunhs_Student_Project/
├── .github/
│   └── workflows/
│       └── ci.yml                       # GitHub Actions 自動型別檢查與建置驗證
├── docs/
│   └── HealthVibe_個人專題構想說明書.pdf  # 專題構想與企劃說明書
├── src/
│   ├── App.tsx                          # 主應用程式（手帳與紅字解析雙模組整合）
│   ├── components/
│   │   ├── DailyLogbookView.tsx         # 每日血糖血壓紀錄本主畫面
│   │   ├── CelebrationModal.tsx         # 打卡慶賀印章、540+ 語庫與 AI 鼓勵視窗
│   │   ├── QuizCardDeck.tsx             # 健檢紅字 5 步驟互動卡片填寫流程
│   │   ├── TechoResultView.tsx          # 紅字診斷報告與處方箋整合視圖
│   │   ├── MetabolicRadarChart.tsx      # 五大代謝風險指標雷達圖
│   │   ├── PrescriptionPlan.tsx         # 個人化飲食、運動與就醫處方籤
│   │   ├── OfficialHpaModal.tsx         # 衛福部國健署官方指引標準視窗
│   │   ├── ProjectSpecModal.tsx         # 專題構想說明書與市場定位視窗
│   │   ├── QuickPresetModal.tsx         # 5 組台灣常見生活案例快速載入
│   │   ├── PrintableLogbookReport.tsx   # A4 每日紀錄回診列印版
│   │   ├── PrintableHealthReport.tsx    # A4 健檢紅字評估處方列印版
│   │   ├── ChibiMascot.tsx              # Ｑ版健康吉祥物 SVG 元件
│   │   └── TechoHeader.tsx              # 頂部導覽列（模組切換／大字模式／列印）
│   ├── constants/
│   │   ├── hpaGuidelines.ts             # 國健署 2022–2026 臨床標準與 722／DASH 資料
│   │   ├── encouragements.ts            # 540+ 句不重複台式暖心鼓勵語庫與洗牌邏輯
│   │   └── presets.ts                   # 5 組健檢案例預設資料
│   ├── types/
│   │   ├── health.ts                    # 健檢指標、評估結果與處方型別定義
│   │   └── logbook.ts                   # 每日紀錄、成就徽章與鼓勵語庫型別定義
│   └── utils/
│       ├── healthCalculator.ts          # BMI、代謝症候群與個人化生活處方計算引擎
│       └── logbookUtils.ts              # 連續天數、徽章解鎖與示範紀錄產生工具
├── server.ts                            # Express 伺服器（整合 Vite 開發與 Gemini API）
├── index.html                           # SPA 入口 HTML
├── package.json                         # 專案腳本與套件相依設定
├── .env.example                         # 環境變數範例檔
└── LICENSE                              # Apache License 2.0 授權條款
```

---

## 快速開始

### 環境需求

- **Node.js** `>= 20`（建議 Node.js 22 LTS）
- **npm**（或 `bun`）

### 1. 安裝相依套件

```bash
npm install
```

### 2. 設定環境變數（選填）

若要啟用「柴犬 AI 小醫師專屬鼓勵」功能，請複製 `.env.example` 為 `.env` 並填入你的 Google Gemini API Key：

```bash
cp .env.example .env
```

編輯 `.env`：

```dotenv
GEMINI_API_KEY="你的_GEMINI_API_KEY"
# 選填：預設為 gemini-4-hydrogen，本機測試亦可改為 gemini-2.5-flash
GEMINI_MODEL="gemini-4-hydrogen"
# 選填：預設 3000
PORT="3000"
```

> **提示**：未設定 `GEMINI_API_KEY` 時，前端所有健檢紅字解析、風險雷達圖、個人化處方箋、每日紀錄、成就徽章與 540+ 句暖心語庫皆可正常離線運作。

### 3. 啟動開發伺服器

```bash
npm run dev
```

啟動後瀏覽器開啟 `http://localhost:3000` 即可使用。

### 4. 型別檢查、正式建置與啟動

```bash
# TypeScript 型別檢查
npm run lint

# 建置前端靜態資源至 dist/
npm run build

# 以正式模式啟動 Express 伺服器（自動提供 dist/ 與 /api/*）
npm start
```

---

## 後端 API 端點

| Method | Path | 說明 |
| :--- | :--- | :--- |
| `GET` | `/api/health` | 回傳伺服器健康狀態、是否已設定 `GEMINI_API_KEY` 與目前使用之模型名稱 |
| `POST` | `/api/encourage` | 接收單筆血糖／血壓量測紀錄、連續天數、生活標籤與備註，透過 Gemini API 生成 55～85 字台式暖心鼓勵語（含低血糖 `< 70 mg/dL` 安全提醒規範） |

---

## 隱私權與醫療免責聲明

1. **本機隱私保護**：所有每日血糖／血壓紀錄與健檢輸入數值均儲存與運算於使用者瀏覽器端（`localStorage`），系統不建立使用者帳號、不於伺服器端保存個人健康資料。僅當使用者主動點擊「柴犬 AI 小醫師專屬回饋」時，才會將該筆去識別化量測數值傳送至 `/api/encourage` 生成鼓勵文字。
2. **非醫療診斷聲明**：本系統係依據衛生福利部國民健康署公開之衛教指引開發，僅供自我健康促進、健康識能轉譯與回診紀錄參考之用，**不構成任何醫療診斷或用藥處方**。若有數值持續異常或身體不適，請務必諮詢專業醫師。

---

## 授權條款

本專案採用 [Apache License 2.0](./LICENSE) 授權。
