import React, { useState, useEffect } from 'react';
import { DailyLogEntry, MeasurementSlot } from '../types/logbook';
import {
  QUICK_LIFE_TAGS,
  SLOT_LABELS,
  evaluateBPStatus,
  evaluateGlucoseStatus,
} from '../utils/logbookUtils';
import { Minus, Plus, X, Check, Pencil, Droplet, HeartPulse } from 'lucide-react';

interface EditLogModalProps {
  entry: DailyLogEntry | null;
  onSave: (updated: DailyLogEntry) => void;
  onClose: () => void;
}

function buildLocalTimestamp(dateStr: string, timeStr: string, fallbackTs: number): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) {
    return fallbackTs;
  }
  const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
  const ts = dt.getTime();
  return Number.isFinite(ts) ? ts : fallbackTs;
}

export const EditLogModal: React.FC<EditLogModalProps> = ({
  entry,
  onSave,
  onClose,
}) => {
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');
  const [slot, setSlot] = useState<MeasurementSlot>('fasting');
  const [recordGlucose, setRecordGlucose] = useState(true);
  const [recordBP, setRecordBP] = useState(true);
  const [glucoseVal, setGlucoseVal] = useState<number>(100);
  const [sbpVal, setSbpVal] = useState<number>(120);
  const [dbpVal, setDbpVal] = useState<number>(78);
  const [pulseVal, setPulseVal] = useState<number>(72);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!entry) return;
    setDateStr(entry.dateStr);
    setTimeStr(entry.timeStr);
    setSlot(entry.slot);
    setRecordGlucose(entry.glucose !== undefined);
    setRecordBP(entry.systolicBP !== undefined && entry.diastolicBP !== undefined);
    setGlucoseVal(entry.glucose ?? 100);
    setSbpVal(entry.systolicBP ?? 120);
    setDbpVal(entry.diastolicBP ?? 78);
    setPulseVal(entry.pulse ?? 72);
    setSelectedTags(entry.tags ?? []);
    setNote(entry.note ?? '');
    setError(null);
  }, [entry]);

  if (!entry) return null;

  const liveGlucoseEval = evaluateGlucoseStatus(glucoseVal, slot);
  const liveBPEval = evaluateBPStatus(sbpVal, dbpVal);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateStr || !timeStr) {
      setError('請填寫有效的日期與時間喔！');
      return;
    }
    if (!recordGlucose && !recordBP) {
      setError('請至少勾選一項「記錄血糖」或「記錄血壓」喔！');
      return;
    }
    if (recordGlucose && (glucoseVal < 30 || glucoseVal > 600)) {
      setError('血糖數值請介於 30～600 mg/dL 之間。');
      return;
    }
    if (recordBP && (sbpVal < 60 || sbpVal > 250 || dbpVal < 30 || dbpVal > 160)) {
      setError('血壓數值超出合理範圍，請確認後再儲存。');
      return;
    }

    setError(null);
    const updated: DailyLogEntry = {
      ...entry,
      dateStr,
      timeStr,
      timestamp: buildLocalTimestamp(dateStr, timeStr, entry.timestamp),
      slot,
      glucose: recordGlucose ? Math.round(glucoseVal) : undefined,
      systolicBP: recordBP ? Math.round(sbpVal) : undefined,
      diastolicBP: recordBP ? Math.round(dbpVal) : undefined,
      pulse: recordBP && pulseVal > 0 ? Math.round(pulseVal) : undefined,
      tags: selectedTags,
      note: note.trim() || undefined,
    };
    onSave(updated);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#2B221B]/55 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF9] rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-4 sm:p-6 border-t sm:border border-[#E7DEC9] shadow-2xl techo-paper max-h-[92vh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#D7C9AE] rounded-full mx-auto sm:hidden" />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EFE7D8]">
          <h2 className="font-editorial text-base sm:text-lg font-bold text-[#2B221B] flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#4E7A2E] shrink-0" />
            <span>修改過往紀錄</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉修改視窗"
            className="min-w-[40px] min-h-[40px] -mr-1 rounded-xl text-[#786757] hover:text-[#2B221B] hover:bg-[#F4EDE1] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="edit-log-date"
                className="text-xs font-bold text-[#5B4C3E] block mb-1"
              >
                量測日期
              </label>
              <input
                id="edit-log-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-sm font-clinical font-bold text-[#2B221B] bg-[#F4EDE1] border border-[#E7DEC9] rounded-xl focus:outline-none focus:border-[#4E7A2E]"
              />
            </div>
            <div>
              <label
                htmlFor="edit-log-time"
                className="text-xs font-bold text-[#5B4C3E] block mb-1"
              >
                量測時間
              </label>
              <input
                id="edit-log-time"
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-sm font-clinical font-bold text-[#2B221B] bg-[#F4EDE1] border border-[#E7DEC9] rounded-xl focus:outline-none focus:border-[#4E7A2E]"
              />
            </div>
          </div>

          {/* Slot */}
          <div>
            <div className="text-xs font-bold text-[#5B4C3E] mb-1.5">量測時段</div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {(Object.keys(SLOT_LABELS) as MeasurementSlot[]).map((key, idx) => {
                const info = SLOT_LABELS[key];
                const active = slot === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSlot(key)}
                    className={`min-h-[42px] px-2 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
                      idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      active
                        ? 'bg-[#4E7A2E] text-white border-[#3F6523]'
                        : 'bg-[#F4EDE1] text-[#5B4C3E] border-[#E7DEC9] hover:bg-[#EAE0CE]'
                    }`}
                  >
                    <span>{info.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Glucose */}
          <div className="p-3.5 rounded-2xl well-inset space-y-2.5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer min-h-[34px] min-w-0">
                <input
                  type="checkbox"
                  checked={recordGlucose}
                  onChange={(e) => setRecordGlucose(e.target.checked)}
                  className="w-5 h-5 accent-[#4E7A2E] rounded shrink-0"
                />
                <Droplet className="w-4 h-4 text-[#4E7A2E] shrink-0" />
                <span className="text-sm font-bold text-[#2B221B]">
                  血糖{' '}
                  <span className="text-xs font-semibold text-[#786757] whitespace-nowrap">
                    (mg/dL)
                  </span>
                </span>
              </label>
              {recordGlucose && (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-lg whitespace-nowrap shrink-0 ${
                    liveGlucoseEval.level === 'danger'
                      ? 'bg-[#FDF0F2] text-[#A82E46] border border-[#F0B1BE]'
                      : liveGlucoseEval.level === 'warning'
                      ? 'bg-[#FFF4DF] text-[#9A510B] border border-[#F2CB87]'
                      : 'bg-[#E7F0DC] text-[#3F6523] border border-[#BED4A4]'
                  }`}
                >
                  {liveGlucoseEval.label}
                </span>
              )}
            </div>

            {recordGlucose && (
              <div className="grid grid-cols-[36px_36px_minmax(0,1fr)_36px_36px] items-center gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => setGlucoseVal((v) => Math.max(40, v - 5))}
                  className="h-10 rounded-xl bg-[#FFFDF9] border border-[#D7C9AE] text-xs font-clinical font-bold text-[#5B4C3E] flex items-center justify-center"
                >
                  -5
                </button>
                <button
                  type="button"
                  aria-label="減少血糖 1"
                  onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                  className="h-10 rounded-xl bg-[#FFFDF9] border border-[#D7C9AE] text-[#5B4C3E] flex items-center justify-center"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  aria-label="修改血糖數值"
                  min={30}
                  max={600}
                  value={glucoseVal}
                  onChange={(e) => setGlucoseVal(Number(e.target.value) || 0)}
                  className="w-full min-w-0 h-11 px-1 text-center font-clinical text-xl font-bold text-[#2B221B] bg-[#FFFDF9] border border-[#D7C9AE] rounded-xl focus:outline-none focus:border-[#4E7A2E]"
                />
                <button
                  type="button"
                  aria-label="增加血糖 1"
                  onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                  className="h-10 rounded-xl bg-[#FFFDF9] border border-[#D7C9AE] text-[#5B4C3E] flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                  className="h-10 rounded-xl bg-[#FFFDF9] border border-[#D7C9AE] text-xs font-clinical font-bold text-[#5B4C3E] flex items-center justify-center"
                >
                  +5
                </button>
              </div>
            )}
          </div>

          {/* BP & Pulse */}
          <div className="p-3.5 rounded-2xl well-inset space-y-2.5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer min-h-[34px] min-w-0">
                <input
                  type="checkbox"
                  checked={recordBP}
                  onChange={(e) => setRecordBP(e.target.checked)}
                  className="w-5 h-5 accent-[#4E7A2E] rounded shrink-0"
                />
                <HeartPulse className="w-4 h-4 text-[#C23B55] shrink-0" />
                <span className="text-sm font-bold text-[#2B221B]">
                  血壓與脈搏{' '}
                  <span className="text-xs font-semibold text-[#786757] whitespace-nowrap">
                    (mmHg)
                  </span>
                </span>
              </label>
              {recordBP && (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-lg whitespace-nowrap shrink-0 ${
                    liveBPEval.level === 'danger'
                      ? 'bg-[#FDF0F2] text-[#A82E46] border border-[#F0B1BE]'
                      : liveBPEval.level === 'warning'
                      ? 'bg-[#FFF4DF] text-[#9A510B] border border-[#F2CB87]'
                      : 'bg-[#E7F0DC] text-[#3F6523] border border-[#BED4A4]'
                  }`}
                >
                  {liveBPEval.label}
                </span>
              )}
            </div>

            {recordBP && (
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#FFFDF9] p-2 rounded-xl border border-[#E7DEC9] text-center min-w-0">
                  <label htmlFor="edit-sbp" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#2B221B] block whitespace-nowrap">
                      收縮壓
                    </span>
                    <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                      高壓
                    </span>
                  </label>
                  <input
                    id="edit-sbp"
                    type="number"
                    inputMode="numeric"
                    min={60}
                    max={250}
                    value={sbpVal}
                    onChange={(e) => setSbpVal(Number(e.target.value) || 0)}
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#2B221B] bg-[#F4EDE1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                  />
                </div>
                <div className="bg-[#FFFDF9] p-2 rounded-xl border border-[#E7DEC9] text-center min-w-0">
                  <label htmlFor="edit-dbp" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#2B221B] block whitespace-nowrap">
                      舒張壓
                    </span>
                    <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                      低壓
                    </span>
                  </label>
                  <input
                    id="edit-dbp"
                    type="number"
                    inputMode="numeric"
                    min={30}
                    max={160}
                    value={dbpVal}
                    onChange={(e) => setDbpVal(Number(e.target.value) || 0)}
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#2B221B] bg-[#F4EDE1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                  />
                </div>
                <div className="bg-[#FFFDF9] p-2 rounded-xl border border-[#E7DEC9] text-center min-w-0">
                  <label htmlFor="edit-pulse" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#2B221B] block whitespace-nowrap">
                      脈搏
                    </span>
                    <span className="text-[11px] font-medium text-[#786757] block whitespace-nowrap">
                      次/分
                    </span>
                  </label>
                  <input
                    id="edit-pulse"
                    type="number"
                    inputMode="numeric"
                    min={35}
                    max={200}
                    value={pulseVal}
                    onChange={(e) => setPulseVal(Number(e.target.value) || 0)}
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#2B221B] bg-[#F4EDE1] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4E7A2E]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tags & Note */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#5B4C3E]">生活小標籤與備註</div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LIFE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#E7F0DC] border-[#4E7A2E] text-[#2F4E1B]'
                        : 'bg-[#F4EDE1] border-[#E7DEC9] text-[#5B4C3E]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              maxLength={100}
              placeholder="補充備註（選填）…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F4EDE1] border border-[#E7DEC9] rounded-xl text-[#2B221B] placeholder:text-[#968675] focus:outline-none focus:border-[#4E7A2E]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#FDF0F2] border border-[#F0B1BE] text-xs font-bold text-[#9A233D]">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-2.5 text-sm sm:text-base font-bold text-white bg-[#4E7A2E] hover:bg-[#3F6523] active:scale-[0.98] rounded-2xl flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-6px_rgba(78,122,46,0.5)]"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>儲存修改</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] px-5 py-2.5 text-sm sm:text-base font-bold text-[#5B4C3E] bg-[#F4EDE1] hover:bg-[#EAE0CE] border border-[#E7DEC9] rounded-2xl"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
