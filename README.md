# HealthVibe Ｑ版健康手帳 & 紅字解析器

> **每日血糖血壓紀錄本（預設首頁）× 健檢報告白話文解讀與慢性病風險自我評估（保留分頁）**  
> 依據衛生福利部國民健康署（HPA）2022–2026 臨床指引與 2022 台灣高血壓治療指引打造

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-ESM-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)

---

## 專題目的與核心功能（F01–F05）

本專題鎖定**每天需要量測與記錄血糖／血壓之民眾與長輩**，旨在取代傳統容易漏記、缺乏互動感的紙本血糖血壓本，同時保留健檢報告紅字白話解析功能：

- **F01 每日血糖血壓快速打卡（預設首頁）**：支援 5 種量測時段、血糖微調按鈕、血壓與脈搏三欄輸入、即時國健署燈號判讀與低血糖安全警示。
- **F02 我的血糖血壓紀錄本**：首頁表單下方常駐即時紀錄清單，並於「紀錄本」分頁提供完整清單、**修改過往紀錄（日期／時間／時段／數值／備註）**、刪除、近 7／30 天平均值、血糖趨勢折線圖、JSON 匯出／匯入備份與 A4 回診列印。
- **F03 日系手帳集章與激勵機制**：每次打卡觸發櫻花蓋章慶賀動畫、月曆集章本（🐾／🌸）、8 枚Ｑ版健康徽章，以及背景靜默運作之不重複暖心鼓勵（並支援選用 Gemini API 生成專屬手寫卡）。
- **F04 健檢紅字解析器（保留分頁）**：5 步驟互動卡片填寫或一鍵套用 5 組虛構台灣生活案例（`data/mock_cases.json`），即時計算 BMI 與國健署代謝症候群 5 大危險因子，產出五角特質星圖與個人化得舒飲食／運動／就醫處方。
- **F05 無障礙與官方指引**：支援長者大字體模式、360px 窄螢幕零溢位排版，並內建衛福部國健署 2022–2026 指引（含 2025 年 30 歲起公費成人健檢新制）。

---

## 重要規格與專案文件（Gate 2 標準結構）

- [需求說明書（F01–F05）](docs/requirements.md)
- [系統設計說明書（P01–P05）](docs/design.md)
- [開發任務清單（T01–T10）](docs/tasks.md)
- [AI 交叉檢核與 F→P→T 追溯紀錄](docs/ai-review.md)
- [Gate 2 構想轉換工作單](docs/concept-conversion-worksheet.md)
- [原始專題構想說明書（PDF）](docs/HealthVibe_%E5%80%8B%E4%BA%BA%E5%B0%88%E9%A1%8C%E6%A7%8B%E6%83%B3%E8%AA%AA%E6%98%8E%E6%9B%B8.pdf)
- [AI 協作開發規範](AGENTS.md)
- [創作素材清單](assets/asset-manifest.csv)
- [衛教指引與醫療邊界備忘](assets/references/clinical-content-notes.md)
- [虛構示範健檢案例（單一資料來源）](data/mock_cases.json)
- [驗收測試檢核清單](tests/manual-test-checklist.md)

---

## 專案目錄結構（已精簡清理無用檔案）

```text
Ntunhs_Student_Project/
├── AGENTS.md                            # AI 協作開發規範與安全邊界
├── README.md                            # 專案總覽與快速啟動指南
├── LICENSE                              # Apache License 2.0
├── docs/                                # 規格與設計核心文件
│   ├── requirements.md                  # 需求說明書 (F01–F05)
│   ├── design.md                        # 系統設計說明書 (P01–P05)
│   ├── tasks.md                         # 開發任務清單 (T01–T10)
│   ├── ai-review.md                     # AI 交叉檢核與處置紀錄
│   ├── concept-conversion-worksheet.md  # Gate 2 構想轉換工作單
│   └── HealthVibe_個人專題構想說明書.pdf  # Gate 1 原始構想書
├── data/
│   └── mock_cases.json                  # 5 組虛構台灣生活健檢案例（單一資料來源）
├── assets/
│   ├── asset-manifest.csv               # 素材清單與授權狀態
│   └── references/
│       └── clinical-content-notes.md    # 國健署 2022–2026 指引與醫療邊界備忘
├── tests/
│   └── manual-test-checklist.md         # 自動化與手動驗收測試清單
├── src/                                 # 前端 React 應用程式（僅保留有效使用中之元件）
│   ├── App.tsx                          # 主應用程式（手帳首頁＋健檢解析分頁）
│   ├── components/
│   │   ├── DailyLogbookView.tsx         # 每日打卡、紀錄本、趨勢圖、月曆與徽章
│   │   ├── EditLogModal.tsx             # 修改過往紀錄彈窗
│   │   ├── CelebrationModal.tsx         # 日系蓋章慶賀動畫與鼓勵小卡
│   │   ├── QuizCardDeck.tsx             # 健檢紅字 5 步驟填寫卡片
│   │   ├── TechoResultView.tsx          # 紅字診斷報告、五角星圖與處方箋
│   │   ├── TechoHeader.tsx              # 頂部導覽列（模組切換／大字／列印）
│   │   ├── ChibiMascot.tsx              # 原創 SVG Ｑ版吉祥物
│   │   ├── OfficialHpaModal.tsx         # 國健署官方標準視窗
│   │   ├── ProjectSpecModal.tsx         # 專題企劃說明視窗
│   │   ├── QuickPresetModal.tsx         # 虛構案例快速套用視窗
│   │   ├── PrintableLogbookReport.tsx   # A4 血糖血壓回診紀錄表列印版
│   │   └── PrintableHealthReport.tsx    # A4 健檢紅字處方箋列印版
│   ├── constants/                       # 國健署門檻常數、鼓勵引擎、案例匯入
│   ├── types/                           # TypeScript 型別定義
│   └── utils/                           # 計算引擎與紀錄統計工具
├── server.ts                            # Express 伺服器（提供 /api/health 與選用 /api/encourage）
├── .github/workflows/ci.yml             # GitHub Actions 自動型別檢查與建置驗證
├── package.json                         # 專案腳本與套件相依設定
└── .env.example                         # 環境變數範例檔
```

---

## 現況與限制

- **已完成**：F01–F05 核心功能實作、360px 窄螢幕與大字模式零溢位驗證、修改過往紀錄端對端測試、GitHub Actions CI 與無用舊檔清理。
- **待完成**：健康管理／護理專業師長正式內容複核與 5–8 位目標使用者試用評估（見 `docs/tasks.md` T10）。
- **明確不做（非 MVP）**：帳號登入、雲端資料庫、真實醫院 HIS／病歷串接、語音輸入與任何醫療診斷或用藥建議。

---

## 快速開始

### 1. 安裝相依套件
```bash
npm install
```

### 2. 設定環境變數（選填）
若要啟用後端 Gemini AI 專屬手寫鼓勵，請複製 `.env.example` 為 `.env` 並填入 `GEMINI_API_KEY`（未設定時系統仍可 100% 離線使用所有核心功能）：
```bash
cp .env.example .env
```

### 3. 開發與建置指令
```bash
npm run dev     # 啟動開發伺服器 (預設 http://localhost:3000)
npm run lint    # TypeScript 型別檢查
npm run build   # 正式建置至 dist/
npm start       # 以正式模式啟動 Express 伺服器
```

---

## 隱私權與醫療免責聲明

1. **本機隱私優先**：所有每日血糖／血壓紀錄與健檢數值皆存於本機瀏覽器 `localStorage`，不建立帳號、不蒐集個人識別資訊。
2. **非醫療診斷聲明**：本系統係依據衛生福利部國民健康署公開衛教指引開發，僅供日常自我紀錄與衛教參考，**不構成任何醫療診斷或處方建議**。如有持續異常或不適，請諮詢合格醫師。

---

## 授權條款

本專案採用 [Apache License 2.0](./LICENSE) 授權。
