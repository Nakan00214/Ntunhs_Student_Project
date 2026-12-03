import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BadgeDefinition, DailyLogEntry } from '../types/logbook';
import { SLOT_LABELS, evaluateBPStatus, evaluateGlucoseStatus } from '../utils/logbookUtils';
import { ChibiMascot, MascotType } from './ChibiMascot';
import { Sparkles, X, Award, RefreshCw, AlertCircle } from 'lucide-react';

interface CelebrationModalProps {
  isOpen: boolean;
  entry: DailyLogEntry | null;
  mascot: MascotType;
  currentStreak: number;
  newlyUnlockedBadges: BadgeDefinition[];
  recentTrendText?: string;
  onSaveAiMessage: (entryId: string, aiMessage: string) => void;
  onViewLogbook?: () => void;
  onClose: () => void;
}

const PETALS = [
  { id: 1, x: '10%', delay: 0, dur: 2.2, emoji: '🌸', size: 'text-xl' },
  { id: 2, x: '24%', delay: 0.15, dur: 2.5, emoji: '✨', size: 'text-lg' },
  { id: 3, x: '38%', delay: 0.08, dur: 2.0, emoji: '💮', size: 'text-xl' },
  { id: 4, x: '52%', delay: 0.25, dur: 2.4, emoji: '🌸', size: 'text-lg' },
  { id: 5, x: '68%', delay: 0.1, dur: 2.3, emoji: '🐾', size: 'text-xl' },
  { id: 6, x: '82%', delay: 0.2, dur: 2.1, emoji: '🌸', size: 'text-xl' },
  { id: 7, x: '90%', delay: 0.05, dur: 2.6, emoji: '✨', size: 'text-lg' },
];

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  entry,
  mascot,
  currentStreak,
  newlyUnlockedBadges,
  recentTrendText,
  onSaveAiMessage,
  onViewLogbook,
  onClose,
}) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (entry) {
      setAiText(entry.aiEncouragement ?? null);
      setAiError(null);
      setAiLoading(false);
    }
  }, [entry?.id]);

  const handleRequestAiCheer = async () => {
    if (!entry || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/encourage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slot: entry.slot,
          glucose: entry.glucose,
          systolicBP: entry.systolicBP,
          diastolicBP: entry.diastolicBP,
          streak: currentStreak,
          tags: entry.tags,
          note: entry.note,
          recentTrend: recentTrendText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.message) {
        setAiError(data.error || 'AI 小醫師暫時忙線，請稍後再試一次。');
        return;
      }
      setAiText(data.message);
      onSaveAiMessage(entry.id, data.message);
    } catch {
      setAiError('無法連線至 AI 鼓勵服務，請確認網路連線後再試。');
    } finally {
      setAiLoading(false);
    }
  };

  if (!entry) return null;

  const glucoseEval =
    entry.glucose !== undefined ? evaluateGlucoseStatus(entry.glucose, entry.slot) : null;
  const bpEval =
    entry.systolicBP !== undefined && entry.diastolicBP !== undefined
      ? evaluateBPStatus(entry.systolicBP, entry.diastolicBP)
      : null;

  const overallMood: 'happy' | 'warning' | 'danger' =
    glucoseEval?.level === 'danger' || bpEval?.level === 'danger'
      ? 'danger'
      : glucoseEval?.level === 'warning' || bpEval?.level === 'warning'
      ? 'warning'
      : 'happy';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#3E3228]/50 backdrop-blur-xs no-print overflow-hidden"
          onClick={onClose}
        >
          {/* Falling Sakura & Sparkles Layer */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
            {PETALS.map((p) => (
              <motion.span
                key={p.id}
                initial={{ y: -40, opacity: 0, rotate: 0 }}
                animate={{
                  y: ['0vh', '90vh'],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, 180, 320],
                }}
                transition={{
                  duration: p.dur,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                style={{ left: p.x }}
                className={`absolute top-0 ${p.size}`}
              >
                {p.emoji}
              </motion.span>
            ))}
          </div>

          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 border-t-2 sm:border-2 border-[#EADFC9] shadow-2xl techo-paper max-h-[90vh] overflow-y-auto"
          >
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1.5 bg-[#DFD3BC] rounded-full mx-auto mb-3 sm:hidden" />

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉慶祝視窗"
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-xl text-[#8A7968] hover:text-[#3E3228] hover:bg-[#FAF5EE] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Stamp Drop Animation */}
            <div className="text-center pt-1 pb-3">
              <motion.div
                initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
                animate={{ scale: 1, opacity: 1, rotate: -3 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                className="kawaii-stamp inline-flex px-5 py-1.5 text-sm sm:text-base border-[#7BA23F] text-[#4B682E] bg-[#E2EAC8]/70 mb-2"
              >
                💮 今日印章蓋好囉！
              </motion.div>

              <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-black text-[#C87624]">
                <span>🔥 連續紀錄第 {currentStreak} 天</span>
                <span className="text-[#DFD3BC]">·</span>
                <span className="text-[#5D4E37]">
                  {SLOT_LABELS[entry.slot].emoji} {SLOT_LABELS[entry.slot].label}
                </span>
              </div>
            </div>

            {/* Newly Unlocked Badges Banner */}
            {newlyUnlockedBadges.length > 0 && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-4 p-4 rounded-2xl bg-[#FFF3D2] border-2 border-[#F6C555] space-y-2"
              >
                <div className="text-sm font-black text-[#A15C07] flex items-center gap-1.5">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>🎉 恭喜解鎖全新Ｑ版徽章！</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {newlyUnlockedBadges.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#F6C555]"
                    >
                      <span className="text-xl">{b.emoji}</span>
                      <div>
                        <div className="text-sm font-black text-[#3E3228] leading-tight">
                          {b.title}
                        </div>
                        <div className="text-xs text-[#7D6B58]">{b.criteriaText}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recorded Values Recap */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {entry.glucose !== undefined && glucoseEval && (
                <div
                  className={`p-3 rounded-2xl border-2 text-center ${
                    entry.systolicBP === undefined ? 'col-span-2' : ''
                  } ${
                    glucoseEval.level === 'danger'
                      ? 'bg-[#FDE8E9] border-[#F4A7B9]'
                      : glucoseEval.level === 'warning'
                      ? 'bg-[#FFF6E5] border-[#F6C555]'
                      : 'bg-[#E2EAC8]/60 border-[#C3D899]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#6B5A4B]">本次血糖</div>
                  <div className="font-mono tabular-nums text-2xl font-black text-[#3E3228] my-0.5">
                    {entry.glucose}{' '}
                    <span className="text-xs font-bold text-[#7D6B58]">mg/dL</span>
                  </div>
                  <div className="text-xs font-black text-[#4A3C31]">{glucoseEval.label}</div>
                </div>
              )}

              {entry.systolicBP !== undefined && entry.diastolicBP !== undefined && bpEval && (
                <div
                  className={`p-3 rounded-2xl border-2 text-center ${
                    entry.glucose === undefined ? 'col-span-2' : ''
                  } ${
                    bpEval.level === 'danger'
                      ? 'bg-[#FDE8E9] border-[#F4A7B9]'
                      : bpEval.level === 'warning'
                      ? 'bg-[#FFF6E5] border-[#F6C555]'
                      : 'bg-[#E2EAC8]/60 border-[#C3D899]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#6B5A4B]">本次血壓</div>
                  <div className="font-mono tabular-nums text-2xl font-black text-[#3E3228] my-0.5">
                    {entry.systolicBP}/{entry.diastolicBP}
                  </div>
                  <div className="text-xs font-black text-[#4A3C31]">{bpEval.label}</div>
                </div>
              )}
            </div>

            {/* Encouragement Quote */}
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              <ChibiMascot
                type={mascot}
                mood={overallMood}
                size={88}
                comment={entry.encouragementText}
              />
            </motion.div>

            {/* Personalized AI Encouragement Section */}
            <div className="mt-4 pt-4 border-t-2 border-[#FAF5EE]">
              {!aiText && !aiLoading && (
                <button
                  type="button"
                  onClick={handleRequestAiCheer}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#FFF6EB] hover:bg-[#FCECD8] border-2 border-[#F6D3AC] text-[#A85F18] text-sm font-black transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>✨ 寫一段針對這次數值的專屬鼓勵</span>
                </button>
              )}

              {aiLoading && (
                <div className="p-4 rounded-2xl bg-[#FFF8EE] border-2 border-[#EADEC9] flex items-center justify-center gap-2.5 text-sm font-bold text-[#8A6234]">
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>柴犬小醫師正在手寫卡片中…</span>
                </div>
              )}

              {aiError && (
                <div className="mt-2 p-3.5 rounded-2xl bg-[#FDE8E9] border border-[#F4A7B9] text-xs sm:text-sm text-[#9A2C46] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div>{aiError}</div>
                    <button
                      type="button"
                      onClick={handleRequestAiCheer}
                      className="underline font-bold mt-1"
                    >
                      再試一次
                    </button>
                  </div>
                </div>
              )}

              {aiText && !aiLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-[#E2EAC8]/50 border-2 border-[#C3D899] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#4B682E] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>柴犬小醫師專屬手寫卡</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRequestAiCheer}
                      className="text-xs font-bold text-[#5A7A3A] hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>換一句</span>
                    </button>
                  </div>
                  <p className="text-sm text-[#3E3228] leading-relaxed font-medium">
                    {aiText}
                  </p>
                </motion.div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              {onViewLogbook && (
                <button
                  type="button"
                  onClick={onViewLogbook}
                  className="w-full min-h-[48px] px-5 py-3 text-base font-black text-white bg-[#7BA23F] hover:bg-[#688D32] active:scale-[0.98] rounded-2xl transition-all shadow-xs"
                >
                  查看我的紀錄本 📒
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`w-full min-h-[48px] px-5 py-3 text-base font-black rounded-2xl transition-all active:scale-[0.98] ${
                  onViewLogbook
                    ? 'text-[#5D4E37] bg-[#FAF5EE] hover:bg-[#F2ECE0] border-2 border-[#EADFC9]'
                    : 'text-white bg-[#7BA23F] hover:bg-[#688D32] shadow-xs'
                }`}
              >
                {onViewLogbook ? '繼續記錄' : '收進手帳本裡 📒'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
