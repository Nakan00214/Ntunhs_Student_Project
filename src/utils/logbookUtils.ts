import {
  BadgeDefinition,
  DailyLogEntry,
  LogbookStats,
  LogStatusLevel,
  MeasurementSlot,
} from '../types/logbook';

export const SLOT_LABELS: Record<
  MeasurementSlot,
  { label: string; short: string; emoji: string; hint: string }
> = {
  fasting: {
    label: '清晨空腹',
    short: '空腹',
    emoji: '🌅',
    hint: '未吃早餐前（國健署標準 < 100）',
  },
  before_meal: {
    label: '餐前量測',
    short: '飯前',
    emoji: '🍽️',
    hint: '午／晚餐前（控糖參考 80–130）',
  },
  after_meal: {
    label: '飯後 2 小時',
    short: '飯後2h',
    emoji: '🍚',
    hint: '從第一口飯算起 2 小時（理想 < 140）',
  },
  bedtime: {
    label: '睡前量測',
    short: '睡前',
    emoji: '🌙',
    hint: '就寢前 1 小時（722 晚間紀錄）',
  },
  other: {
    label: '隨時記錄',
    short: '隨時',
    emoji: '⏱️',
    hint: '運動後或身體微恙隨時留存',
  },
};

export const QUICK_LIFE_TAGS = [
  '💊 按時服藥',
  '🚶 飯後散步',
  '🥗 吃得清淡',
  '🍱 外食聚餐',
  '💧 多喝開水',
  '😴 睡眠充足',
  '🌙 熬夜沒睡好',
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_step',
    title: '初登場印章',
    subtitle: '開啟健康手帳第一頁',
    criteriaText: '完成第 1 筆紀錄',
    emoji: '🌱',
    accentColor: '#4B682E',
    bgTint: '#E2EAC8',
    borderTint: '#B6CE89',
  },
  {
    id: 'streak_3',
    title: '三日萌芽章',
    subtitle: '好習慣悄悄發芽了',
    criteriaText: '連續打卡 3 天',
    emoji: '🌸',
    accentColor: '#B84A66',
    bgTint: '#FDE8E9',
    borderTint: '#F4A7B9',
  },
  {
    id: 'streak_7',
    title: '七日達人章',
    subtitle: '達成國健署 722 一週門檻',
    criteriaText: '連續打卡 7 天',
    emoji: '🏆',
    accentColor: '#C87624',
    bgTint: '#FFF3D2',
    borderTint: '#F6C555',
  },
  {
    id: 'streak_14',
    title: '雙週職人章',
    subtitle: '兩週穩穩守護心血管',
    criteriaText: '連續打卡 14 天',
    emoji: '🦊',
    accentColor: '#A15C28',
    bgTint: '#FFE8D4',
    borderTint: '#E8A878',
  },
  {
    id: 'streak_30',
    title: '滿月守護神',
    subtitle: '血糖血壓手帳最高榮譽',
    criteriaText: '連續打卡 30 天',
    emoji: '👑',
    accentColor: '#7C4B94',
    bgTint: '#F3E8FA',
    borderTint: '#D2B3E6',
  },
  {
    id: 'total_10',
    title: '十筆勤學章',
    subtitle: '累積專屬健康趨勢曲線',
    criteriaText: '累積滿 10 筆紀錄',
    emoji: '📒',
    accentColor: '#3B6E8C',
    bgTint: '#E3F2FA',
    borderTint: '#9AC6E2',
  },
  {
    id: 'dual_master',
    title: '糖壓雙修章',
    subtitle: '血糖與血壓同步守護',
    criteriaText: '單次同時記錄血糖與血壓',
    emoji: '💖',
    accentColor: '#B84A66',
    bgTint: '#FCEBF0',
    borderTint: '#EBADC0',
  },
  {
    id: 'early_bird',
    title: '晨間早起鳥',
    subtitle: '早晨空腹打卡乖寶寶',
    criteriaText: '完成 3 次清晨空腹紀錄',
    emoji: '☀️',
    accentColor: '#B8741C',
    bgTint: '#FFF5DA',
    borderTint: '#F2CC77',
  },
];

export function formatLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLocalTime(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function evaluateGlucoseStatus(
  glucose: number,
  slot: MeasurementSlot
): { level: LogStatusLevel; label: string; tip: string } {
  if (glucose < 70) {
    return {
      level: 'danger',
      label: '偏低注意',
      tip: '低於 70 mg/dL 屬低血糖警戒，請立即補充 15g 含糖食物或果汁並於 15 分鐘後複測。',
    };
  }
  if (slot === 'fasting') {
    if (glucose < 100) {
      return { level: 'normal', label: '空腹理想', tip: '符合國健署正常空腹標準（< 100 mg/dL）。' };
    }
    if (glucose < 126) {
      return {
        level: 'warning',
        label: '前期／控糖區',
        tip: '空腹 100–125 mg/dL 屬前期偏高（糖友控糖目標一般為 80–130）。',
      };
    }
    return {
      level: 'danger',
      label: '空腹偏高',
      tip: '空腹達 126 mg/dL 以上，建議留意昨晚晚餐份量與睡眠，持續偏高請回診討論。',
    };
  }
  if (slot === 'after_meal') {
    if (glucose < 140) {
      return { level: 'normal', label: '飯後理想', tip: '餐後血糖非常平穩（< 140 mg/dL）。' };
    }
    if (glucose < 180) {
      return {
        level: 'warning',
        label: '飯後微升',
        tip: '符合糖尿病學會餐後 < 180 控糖範圍，飯後散步 15 分鐘會更平穩喔！',
      };
    }
    return {
      level: 'danger',
      label: '飯後偏高',
      tip: '餐後超過 180 mg/dL，可觀察本餐精緻澱粉或含糖飲料份量。',
    };
  }
  // before_meal / bedtime / other
  if (glucose < 130) {
    return { level: 'normal', label: '平穩理想', tip: '數值平穩舒適，請繼續保持！' };
  }
  if (glucose < 160) {
    return { level: 'warning', label: '微幅偏高', tip: '略偏高一些，記得多喝開水、輕鬆活動。' };
  }
  return { level: 'danger', label: '偏高留意', tip: '數值偏高，建議搭配飲食紀錄於回診時與醫師討論。' };
}

export function evaluateBPStatus(
  sbp: number,
  dbp: number
): { level: LogStatusLevel; label: string; tip: string } {
  if (sbp < 90 || dbp < 60) {
    return {
      level: 'warning',
      label: '血壓偏低',
      tip: '數值偏低，起身動作請放慢；若有頭暈無力請多休息或就醫評估。',
    };
  }
  if (sbp < 120 && dbp < 80) {
    return {
      level: 'normal',
      label: '理想血壓',
      tip: '符合 2022 台灣高血壓指引理想居家標準（< 120/80 mmHg）。',
    };
  }
  if (sbp < 130 && dbp < 80) {
    return {
      level: 'warning',
      label: '血壓偏高前期',
      tip: '處於 120–129 / < 80 前期範圍，落實減鹽得舒飲食有助回穩。',
    };
  }
  return {
    level: 'danger',
    label: '偏高警戒',
    tip: '已達 2022 台灣居家高血壓標準（≥ 130/80 mmHg），建議靜坐 5 分鐘後複測並持續 722 紀錄。',
  };
}

export function getEntryOverallStatus(entry: Pick<DailyLogEntry, 'glucose' | 'systolicBP' | 'diastolicBP' | 'slot'>): LogStatusLevel {
  const levels: LogStatusLevel[] = [];
  if (entry.glucose !== undefined) {
    levels.push(evaluateGlucoseStatus(entry.glucose, entry.slot).level);
  }
  if (entry.systolicBP !== undefined && entry.diastolicBP !== undefined) {
    levels.push(evaluateBPStatus(entry.systolicBP, entry.diastolicBP).level);
  }
  if (levels.includes('danger')) return 'danger';
  if (levels.includes('warning')) return 'warning';
  return 'normal';
}

function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return formatLocalDate(dt);
}

export function computeLogbookStats(logs: DailyLogEntry[]): LogbookStats {
  const todayStr = formatLocalDate();
  const uniqueDateSet = new Set(logs.map((l) => l.dateStr));
  const sortedDates = Array.from(uniqueDateSet).sort(); // ascending YYYY-MM-DD

  // Longest streak across all history
  let longestStreak = 0;
  let running = 0;
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      running = 1;
    } else {
      const expectedNext = addDays(sortedDates[i - 1], 1);
      running = sortedDates[i] === expectedNext ? running + 1 : 1;
    }
    if (running > longestStreak) longestStreak = running;
  }

  // Current streak: anchored at today if logged today, or yesterday if logged yesterday
  let currentStreak = 0;
  const yesterdayStr = addDays(todayStr, -1);
  let cursor = uniqueDateSet.has(todayStr)
    ? todayStr
    : uniqueDateSet.has(yesterdayStr)
    ? yesterdayStr
    : null;

  while (cursor && uniqueDateSet.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  const todayCount = logs.filter((l) => l.dateStr === todayStr).length;
  const fastingCount = logs.filter((l) => l.slot === 'fasting').length;
  const hasDualLog = logs.some(
    (l) => l.glucose !== undefined && l.systolicBP !== undefined && l.diastolicBP !== undefined
  );

  const unlockedBadgeIds: string[] = [];
  if (logs.length >= 1) unlockedBadgeIds.push('first_step');
  if (longestStreak >= 3) unlockedBadgeIds.push('streak_3');
  if (longestStreak >= 7) unlockedBadgeIds.push('streak_7');
  if (longestStreak >= 14) unlockedBadgeIds.push('streak_14');
  if (longestStreak >= 30) unlockedBadgeIds.push('streak_30');
  if (logs.length >= 10) unlockedBadgeIds.push('total_10');
  if (hasDualLog) unlockedBadgeIds.push('dual_master');
  if (fastingCount >= 3) unlockedBadgeIds.push('early_bird');

  return {
    currentStreak,
    longestStreak,
    totalLogs: logs.length,
    uniqueDays: uniqueDateSet.size,
    todayCount,
    unlockedBadgeIds,
  };
}

/**
 * 產生過去 6 天連續紀錄範本（讓使用者與老師一鍵體驗趨勢圖、月曆集章，
 * 且今天再記錄一筆就會馬上觸發「連續 7 天達人徽章」慶祝動畫！）
 */
export function createSampleSixDayLogs(): DailyLogEntry[] {
  const today = new Date();
  const sampleDays = [
    { offset: -6, slot: 'fasting' as MeasurementSlot, time: '07:20', glucose: 112, sbp: 132, dbp: 84, pulse: 74, tags: ['💊 按時服藥'], note: '開始使用手帳本紀錄！' },
    { offset: -5, slot: 'fasting' as MeasurementSlot, time: '07:35', glucose: 106, sbp: 128, dbp: 82, pulse: 72, tags: ['💊 按時服藥', '🥗 吃得清淡'], note: '早餐換無糖豆漿＋水煮蛋' },
    { offset: -4, slot: 'after_meal' as MeasurementSlot, time: '14:10', glucose: 146, sbp: 126, dbp: 79, pulse: 76, tags: ['🚶 飯後散步'], note: '午餐便當飯減半、散步 15 分' },
    { offset: -3, slot: 'fasting' as MeasurementSlot, time: '07:15', glucose: 101, sbp: 124, dbp: 78, pulse: 70, tags: ['💊 按時服藥', '💧 多喝開水'], note: '早起氣色不錯' },
    { offset: -2, slot: 'bedtime' as MeasurementSlot, time: '22:05', glucose: 124, sbp: 122, dbp: 76, pulse: 68, tags: ['🥗 吃得清淡', '😴 睡眠充足'], note: '晚餐青菜豆腐湯很清爽' },
    { offset: -1, slot: 'fasting' as MeasurementSlot, time: '07:25', glucose: 96, sbp: 118, dbp: 76, pulse: 71, tags: ['💊 按時服藥', '🚶 飯後散步'], note: '昨天空腹回到 100 以下啦！' },
  ];

  return sampleDays.map((item, idx) => {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + item.offset);
    const [hh, mm] = item.time.split(':').map(Number);
    dt.setHours(hh, mm, 0, 0);
    return {
      id: `sample_${idx + 1}_${dt.getTime()}`,
      dateStr: formatLocalDate(dt),
      timeStr: item.time,
      timestamp: dt.getTime(),
      slot: item.slot,
      glucose: item.glucose,
      systolicBP: item.sbp,
      diastolicBP: item.dbp,
      pulse: item.pulse,
      tags: item.tags,
      note: item.note,
      encouragementId: idx + 1,
      encouragementText: '穩定紀錄每一天，你正在把健康變成最棒的日常習慣！',
    };
  });
}
