import {
  HealthInputs,
  LifestylePrescription,
  MetabolicSyndromeResult,
  MetricEvaluation,
} from '../types/health';
import { DailyLogEntry, LogbookStats } from '../types/logbook';
import { calculateBMI } from './healthCalculator';
import {
  BADGE_DEFINITIONS,
  SLOT_LABELS,
  evaluateBPStatus,
  evaluateGlucoseStatus,
  formatLocalDate,
} from './logbookUtils';

function escapeMdCell(text: string): string {
  return text.replace(/\|/g, '｜').replace(/\r?\n/g, ' ').trim();
}

export function generateLogbookMarkdown(
  logs: DailyLogEntry[],
  stats: LogbookStats
): { filename: string; content: string } {
  const todayIso = formatLocalDate();
  const sortedLogs = [...logs].sort((a, b) => b.timestamp - a.timestamp);
  const glucoseLogs = sortedLogs.filter((l) => l.glucose !== undefined);
  const bpLogs = sortedLogs.filter(
    (l) => l.systolicBP !== undefined && l.diastolicBP !== undefined
  );

  const avgGlucose =
    glucoseLogs.length > 0
      ? Math.round(
          glucoseLogs.reduce((acc, l) => acc + (l.glucose || 0), 0) / glucoseLogs.length
        )
      : null;
  const minGlucose =
    glucoseLogs.length > 0
      ? Math.min(...glucoseLogs.map((l) => l.glucose || 0))
      : null;
  const maxGlucose =
    glucoseLogs.length > 0
      ? Math.max(...glucoseLogs.map((l) => l.glucose || 0))
      : null;
  const avgSbp =
    bpLogs.length > 0
      ? Math.round(bpLogs.reduce((acc, l) => acc + (l.systolicBP || 0), 0) / bpLogs.length)
      : null;
  const avgDbp =
    bpLogs.length > 0
      ? Math.round(bpLogs.reduce((acc, l) => acc + (l.diastolicBP || 0), 0) / bpLogs.length)
      : null;

  const unlockedNames = BADGE_DEFINITIONS.filter((b) =>
    stats.unlockedBadgeIds.includes(b.id)
  )
    .map((b) => `${b.emoji} ${b.title}`)
    .join('、');

  const lines: string[] = [
    '# HealthVibe 居家血糖與血壓回診紀錄本',
    '',
    `> 匯出日期：${todayIso}  `,
    '> 參考基準：衛生福利部國民健康署（HPA）標準與 2022 台灣高血壓 722 居家量測指引（供門診醫師參閱）',
    '',
    '---',
    '',
    '## 一、整體紀錄摘要',
    '',
    '| 統計項目 | 數值 |',
    '| :--- | :--- |',
    `| 連續打卡天數 | ${stats.currentStreak} 天（最長連續 ${stats.longestStreak} 天） |`,
    `| 累計天數 / 總筆數 | ${stats.uniqueDays} 天 / ${stats.totalLogs} 筆 |`,
    `| 平均血糖 | ${avgGlucose !== null ? `${avgGlucose} mg/dL` : '尚無紀錄'} |`,
    `| 血糖波動區間 | ${minGlucose !== null && maxGlucose !== null ? `${minGlucose} ～ ${maxGlucose} mg/dL（高低落差 ${maxGlucose - minGlucose} mg/dL）` : '尚無紀錄'} |`,
    `| 平均血壓 | ${avgSbp !== null && avgDbp !== null ? `${avgSbp} / ${avgDbp} mmHg` : '尚無紀錄'} |`,
    `| 已解鎖徽章 | ${unlockedNames || '尚無'} |`,
    '',
    '---',
    '',
    '## 二、居家量測完整紀錄表',
    '',
  ];

  if (sortedLogs.length === 0) {
    lines.push('_目前尚無量測紀錄，請先於 HealthVibe 手帳記錄血糖或血壓後再匯出。_', '');
  } else {
    lines.push(
      '| 日期 | 時間 | 時段 | 血糖 (mg/dL) | 血糖狀態 | 血壓 (mmHg) | 血壓狀態 | 脈搏 | 生活標籤與備註 |',
      '| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :---: | :--- |'
    );

    for (const log of sortedLogs) {
      const gEval =
        log.glucose !== undefined ? evaluateGlucoseStatus(log.glucose, log.slot) : null;
      const bEval =
        log.systolicBP !== undefined && log.diastolicBP !== undefined
          ? evaluateBPStatus(log.systolicBP, log.diastolicBP)
          : null;
      const noteText = [...log.tags, log.note].filter(Boolean).join(' · ') || '—';

      lines.push(
        `| ${log.dateStr} | ${log.timeStr} | ${SLOT_LABELS[log.slot].label} | ${
          log.glucose !== undefined ? log.glucose : '—'
        } | ${gEval ? gEval.label : '—'} | ${
          log.systolicBP !== undefined && log.diastolicBP !== undefined
            ? `${log.systolicBP}/${log.diastolicBP}`
            : '—'
        } | ${bEval ? bEval.label : '—'} | ${
          log.pulse !== undefined ? log.pulse : '—'
        } | ${escapeMdCell(noteText)} |`
      );
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    '## 三、居家血壓 722 量測原則備忘',
    '',
    '- **7**：連續量測 **7 天**，取得真實穩態基準線。',
    '- **2**：每天量 **2 回**（早晨起床排尿後、未吃早餐未服藥前；夜間睡前 1 小時）。',
    '- **2**：每回靜坐休息 5 分鐘後量 **2 遍**（間隔 1 分鐘），取兩次平均值記錄。',
    '',
    '---',
    '',
    '_聲明：本檔案由 HealthVibe Ｑ版健康手帳以 UTF-8 Markdown 格式匯出，僅供個人居家量測追蹤與門診醫師問診參考，不構成臨床醫療診斷或處方建議。_'
  );

  return {
    filename: `HealthVibe_血糖血壓紀錄本_${todayIso}.md`,
    content: lines.join('\n'),
  };
}

export function generateHealthReportMarkdown(
  inputs: HealthInputs,
  result: MetabolicSyndromeResult,
  metrics: MetricEvaluation[],
  prescription: LifestylePrescription
): { filename: string; content: string } {
  const todayIso = formatLocalDate();
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);

  const lines: string[] = [
    '# HealthVibe 健檢報告白話解析與個人生活改善處方',
    '',
    `> 匯出日期：${todayIso}  `,
    '> 臨床指引基準：衛生福利部國民健康署（HPA）2022–2026 成人預防保健與代謝症候群防治計畫',
    '',
    '---',
    '',
    '## 一、基本生理特徵與綜合判定',
    '',
    '| 項目 | 內容 |',
    '| :--- | :--- |',
    `| 生理性別 / 年齡 | ${inputs.gender === 'male' ? '男性' : '女性'} / ${inputs.age} 歲 |`,
    `| 身高 / 體重 / BMI | ${inputs.height} cm / ${inputs.weight} kg / **${bmiInfo.bmi}**（${bmiInfo.label}） |`,
    `| 代謝症候群判定 | **${result.overallStatusTitle}**（符合 ${result.criteriaMetCount} / ${result.totalCriteria} 項，滿 3 項達標） |`,
    `| 共病相對風險參考 | 糖尿病 ${result.relativeRisks.diabetes} 倍、高血壓 ${result.relativeRisks.hypertension} 倍、高血脂 ${result.relativeRisks.hyperlipidemia} 倍、心血管 ${result.relativeRisks.cardiovascular} 倍 |`,
    '',
    `> ${result.overallSummary}`,
    '',
    '---',
    '',
    '## 二、國健署核心生化指標白話檢核',
    '',
    '| 指標名稱 | 受測數值 | 國健署標準 | 狀態判定 | 白話機轉比喻 |',
    '| :--- | :---: | :--- | :--- | :--- |',
  ];

  for (const m of metrics) {
    const statusIcon =
      m.status === 'danger' ? '⚠️ 超標' : m.status === 'warning' ? '⚡ 邊緣' : '✓ 正常';
    lines.push(
      `| ${escapeMdCell(m.name)} | ${m.value} ${m.unit} | ${escapeMdCell(
        m.standardRangeText
      )} | ${statusIcon}（${escapeMdCell(m.statusLabel)}） | ${escapeMdCell(
        m.metaphorTitle
      )} |`
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 三、🍱 日系手帳元氣便當：一日三餐替換方（得舒飲食 DASH 原則）',
    '',
    '| 餐別 | ❌ 少吃地雷 | 🌸 元氣替換 | 💡 營養與控糖理由 |',
    '| :--- | :--- | :--- | :--- |'
  );

  for (const swap of prescription.dietPlan.mealSwaps) {
    lines.push(
      `| **${escapeMdCell(swap.meal)}** | ${escapeMdCell(swap.avoid)} | ${escapeMdCell(
        swap.replaceWith
      )} | ${escapeMdCell(swap.reason)} |`
    );
  }

  lines.push(
    '',
    '---',
    '',
    '## 四、🏃 每週運動目標與生活建議',
    '',
    `- **每週目標**：${prescription.exercisePlan.weeklyGoalText}`,
    `- **推薦運動**：${prescription.exercisePlan.recommendedActivities.join('、')}`,
    ...prescription.exercisePlan.tips.map((t) => `- ${t}`),
    '',
    '---',
    '',
    '## 五、🩺 建議就醫科別與回診提問清單',
    '',
    `- **建議就診科別**：${prescription.consultationGuide.recommendedDepartments.join('、')}`,
    `- **建議回診時程**：${prescription.consultationGuide.urgencyText}`,
    `- **就診攜帶物品**：${prescription.consultationGuide.itemsToBring.join('、')}`,
    '',
    '### 回診必問問題',
    ...prescription.consultationGuide.questionsForDoctor.map((q, i) => `${i + 1}. ${q}`),
    '',
    '---',
    '',
    '## 六、居家血壓「722 原則」連續 7 天自主記錄表',
    '',
    '| 天數 | 早晨第 1 遍 | 早晨第 2 遍 | 早晨平均 | 晚間第 1 遍 | 晚間第 2 遍 | 晚間平均 |',
    '| :--- | :---: | :---: | :---: | :---: | :---: | :---: |',
    ...[1, 2, 3, 4, 5, 6, 7].map(
      (d) => `| 第 ${d} 天 | ___ / ___ | ___ / ___ | ___ / ___ | ___ / ___ | ___ / ___ | ___ / ___ |`
    ),
    '',
    '---',
    '',
    '_聲明：本檔案由 HealthVibe 紅字解析器以 UTF-8 Markdown 格式匯出，依據衛生福利部國民健康署公開衛教指引產生，僅供自我健康管理與回診參考，不構成臨床醫療診斷或用藥處方。_'
  );

  return {
    filename: `HealthVibe_健檢紅字處方_${todayIso}.md`,
    content: lines.join('\n'),
  };
}

export function downloadMarkdownFile(filename: string, content: string): void {
  // Prepend UTF-8 BOM so Traditional Chinese displays cleanly across Windows/macOS/mobile editors
  const blob = new Blob(['\uFEFF' + content], {
    type: 'text/markdown;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
