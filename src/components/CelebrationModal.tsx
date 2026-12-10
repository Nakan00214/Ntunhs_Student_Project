import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BadgeDefinition, DailyLogEntry } from '../types/logbook';
import { SLOT_LABELS, evaluateBPStatus, evaluateGlucoseStatus } from '../utils/logbookUtils';
import { ChibiMascot, MascotType } from './ChibiMascot';
import { Sparkles, X, Award, RefreshCw, AlertCircle, Flame, BookOpen } from 'lucide-react';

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

const SPARKS = [
  { id: 1, x: '10%', delay: 0, dur: 2.2, emoji: '⭐', size: 'text-xl' },
  { id: 2, x: '24%', delay: 0.15, dur: 2.5, emoji: '✨', size: 'text-lg' },
  { id: 3, x: '38%', delay: 0.08, dur: 2.0, emoji: '🏆', size: 'text-xl' },
  { id: 4, x: '52%', delay: 0.25, dur: 2.4, emoji: '⭐', size: 'text-lg' },
  { id: 5, x: '68%', delay: 0.1, dur: 2.3, emoji: '⚔️', size: 'text-xl' },
  { id: 6, x: '82%', delay: 0.2, dur: 2.1, emoji: '✨', size: 'text-xl' },
  { id: 7, x: '90%', delay: 0.05, dur: 2.6, emoji: '⭐', size: 'text-lg' },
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#04060F]/80 backdrop-blur-xs no-print overflow-hidden"
          onClick={onClose}
        >
          {/* Starlight Celebration Sparks Layer */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
            {SPARKS.map((p) => (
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
            className="relative z-10 journal-sheet rounded-t-2xl sm:rounded-xl max-w-lg w-full p-5 sm:p-7 max-h-[90vh] overflow-y-auto"
          >
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1.5 bg-[#425592] rounded-full mx-auto mb-3 sm:hidden" />

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉慶祝視窗"
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-md text-[#93A0C8] hover:text-[#FFF7DF] hover:bg-[#1E2A54] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {/* QUEST CLEARED + LEVEL UP Stamp */}
            <div className="text-center pt-1 pb-3">
              <div className="font-pixel text-xs text-[#38D98A] tracking-widest mb-1.5">
                ★ QUEST CLEARED · +EXP ★
              </div>
              <motion.div
                initial={{ scale: 2.0, opacity: 0, rotate: -12 }}
                animate={{ scale: 1, opacity: 1, rotate: -1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                className="kawaii-stamp inline-flex px-5 py-1.5 text-sm sm:text-base border-[#F7C352] text-[#FFE599] bg-[#3B2D13] mb-2.5"
              >
                今日委託完成・印章蓋好囉！
              </motion.div>

              <div className="flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-[#F7C352]">
                <span className="inline-flex items-center gap-1">
                  <Flame className="w-4 h-4 text-[#FF8C42] shrink-0" />
                  <span>
                    連續冒險第 <span className="font-clinical">{currentStreak}</span> 天
                  </span>
                </span>
                <span className="text-[#425592]">·</span>
                <span className="text-[#CBD3EC]">{SLOT_LABELS[entry.slot].label}</span>
              </div>
            </div>

            {/* Newly Unlocked Achievement Relics */}
            {newlyUnlockedBadges.length > 0 && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-4 p-4 rounded-lg bg-[#2A2212] border-2 border-[#F7C352] space-y-2"
              >
                <div className="text-sm font-bold text-[#FFE599] flex items-center gap-1.5">
                  <Award className="w-4 h-4 shrink-0 text-[#F7C352]" />
                  <span>恭喜解鎖全新公會勳章！</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {newlyUnlockedBadges.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#131932] border border-[#F7C352]"
                    >
                      <span className="text-xl">{b.emoji}</span>
                      <div>
                        <div className="text-sm font-bold text-[#FFF7DF] leading-tight">
                          {b.title}
                        </div>
                        <div className="text-xs text-[#93A0C8]">{b.criteriaText}</div>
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
                  className={`p-3 rounded-lg border-2 text-center ${
                    entry.systolicBP === undefined ? 'col-span-2' : ''
                  } ${
                    glucoseEval.level === 'danger'
                      ? 'bg-[#2C1120] border-[#FF5C77]'
                      : glucoseEval.level === 'warning'
                      ? 'bg-[#2E220D] border-[#F7C352]'
                      : 'bg-[#103527] border-[#38D98A]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#CBD3EC]">本次血糖</div>
                  <div className="font-clinical text-2xl font-bold text-[#FFF7DF] my-0.5">
                    {entry.glucose}{' '}
                    <span className="text-xs font-semibold text-[#93A0C8]">mg/dL</span>
                  </div>
                  <div className="text-xs font-bold text-[#FFE599]">{glucoseEval.label}</div>
                </div>
              )}

              {entry.systolicBP !== undefined && entry.diastolicBP !== undefined && bpEval && (
                <div
                  className={`p-3 rounded-lg border-2 text-center ${
                    entry.glucose === undefined ? 'col-span-2' : ''
                  } ${
                    bpEval.level === 'danger'
                      ? 'bg-[#2C1120] border-[#FF5C77]'
                      : bpEval.level === 'warning'
                      ? 'bg-[#2E220D] border-[#F7C352]'
                      : 'bg-[#103527] border-[#38D98A]'
                  }`}
                >
                  <div className="text-xs font-bold text-[#CBD3EC]">本次血壓</div>
                  <div className="font-clinical text-2xl font-bold text-[#FFF7DF] my-0.5">
                    {entry.systolicBP}/{entry.diastolicBP}
                  </div>
                  <div className="text-xs font-bold text-[#FFE599]">{bpEval.label}</div>
                </div>
              )}
            </div>

            {/* Companion Encouragement Quote */}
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
            <div className="mt-4 pt-4 border-t-2 border-[#26325C]">
              {!aiText && !aiLoading && (
                <button
                  type="button"
                  onClick={handleRequestAiCheer}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-md rpg-btn-gold text-sm font-bold transition-all active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>請公會夥伴寫一段專屬鼓勵</span>
                </button>
              )}

              {aiLoading && (
                <div className="p-4 rounded-lg bg-[#2A2212] border border-[#F7C352] flex items-center justify-center gap-2.5 text-sm font-bold text-[#FFE599]">
                  <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                  <span>柴犬公會醫師正在手寫冒險卷軸中…</span>
                </div>
              )}

              {aiError && (
                <div className="mt-2 p-3.5 rounded-lg bg-[#3C1323] border border-[#FF5C77] text-xs sm:text-sm text-[#FFA6B5] flex items-start gap-2">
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
                  className="p-4 rounded-lg bg-[#103527] border-2 border-[#38D98A] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#6CF0AD] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>公會醫師專屬鼓勵卷軸</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRequestAiCheer}
                      className="text-xs font-bold text-[#FFE599] hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>換一句</span>
                    </button>
                  </div>
                  <p className="text-sm text-[#FFF7DF] leading-relaxed font-medium">{aiText}</p>
                </motion.div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col sm:flex-row gap-2">
              {onViewLogbook && (
                <button
                  type="button"
                  onClick={onViewLogbook}
                  className="w-full min-h-[48px] px-5 py-3 text-base font-editorial font-bold text-white rpg-btn-emerald rounded-md transition-all flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>查看我的紀錄本</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`w-full min-h-[48px] px-5 py-3 text-base font-bold rounded-md transition-all active:translate-y-0.5 ${
                  onViewLogbook
                    ? 'text-[#CBD3EC] bg-[#162044] hover:bg-[#1E2C59] border-2 border-[#3B4E85]'
                    : 'text-white rpg-btn-emerald'
                }`}
              >
                {onViewLogbook ? '繼續記錄' : '收進冒險日誌'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
