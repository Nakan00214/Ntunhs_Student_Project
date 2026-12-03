export type MeasurementSlot =
  | 'fasting'
  | 'before_meal'
  | 'after_meal'
  | 'bedtime'
  | 'other';

export type LogStatusLevel = 'normal' | 'warning' | 'danger';

export interface DailyLogEntry {
  id: string;
  dateStr: string; // YYYY-MM-DD (local)
  timeStr: string; // HH:mm (local)
  timestamp: number;
  slot: MeasurementSlot;
  glucose?: number; // mg/dL
  systolicBP?: number; // mmHg
  diastolicBP?: number; // mmHg
  pulse?: number; // bpm
  tags: string[];
  note?: string;
  encouragementId: number;
  encouragementText: string;
  aiEncouragement?: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  criteriaText: string;
  emoji: string;
  accentColor: string;
  bgTint: string;
  borderTint: string;
}

export interface LogbookStats {
  currentStreak: number;
  longestStreak: number;
  totalLogs: number;
  uniqueDays: number;
  todayCount: number;
  unlockedBadgeIds: string[];
}

export interface EncouragementItem {
  id: number;
  category:
    | 'general'
    | 'normal_reward'
    | 'gentle_comfort'
    | 'streak_cheer'
    | 'morning_fasting'
    | 'after_meal'
    | 'bedtime';
  text: string;
  mascot: 'doctor_shiba' | 'sweeper_cat' | 'sugar_fairy' | 'heart_pump' | 'onigiri_tummy';
}
