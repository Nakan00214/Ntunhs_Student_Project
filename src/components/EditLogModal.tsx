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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#04060F]/80 backdrop-blur-xs no-print"
      onClick={onClose}
    >
      <div
        className="journal-sheet rounded-t-2xl sm:rounded-xl max-w-lg w-full p-4 sm:p-6 max-h-[92vh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#425592] rounded-full mx-auto sm:hidden" />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#26325C]">
          <h2 className="font-editorial text-base sm:text-lg font-bold text-[#F7C352] flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#38D98A] shrink-0" />
            <span>修改過往冒險紀錄</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉修改視窗"
            className="min-w-[40px] min-h-[40px] -mr-1 rounded-md text-[#93A0C8] hover:text-[#FFF7DF] hover:bg-[#1E2A54] flex items-center justify-center"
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
                className="text-xs font-bold text-[#CBD3EC] block mb-1"
              >
                量測日期
              </label>
              <input
                id="edit-log-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-sm font-clinical font-bold text-[#FFF7DF] bg-[#0A0F21] border-2 border-[#314174] rounded-md focus:outline-none focus:border-[#F7C352]"
              />
            </div>
            <div>
              <label
                htmlFor="edit-log-time"
                className="text-xs font-bold text-[#CBD3EC] block mb-1"
              >
                量測時間
              </label>
              <input
                id="edit-log-time"
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full min-h-[44px] px-2.5 py-2 text-sm font-clinical font-bold text-[#FFF7DF] bg-[#0A0F21] border-2 border-[#314174] rounded-md focus:outline-none focus:border-[#F7C352]"
              />
            </div>
          </div>

          {/* Slot */}
          <div>
            <div className="text-xs font-bold text-[#CBD3EC] mb-1.5">量測時段</div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {(Object.keys(SLOT_LABELS) as MeasurementSlot[]).map((key, idx) => {
                const info = SLOT_LABELS[key];
                const active = slot === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSlot(key)}
                    className={`min-h-[42px] px-2 py-1.5 rounded-md border-2 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1 whitespace-nowrap ${
                      idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      active
                        ? 'rpg-btn-emerald text-white'
                        : 'bg-[#10162E] text-[#CBD3EC] border-[#314174] hover:bg-[#1A244A]'
                    }`}
                  >
                    <span>{info.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Glucose */}
          <div className="p-3.5 rounded-lg well-inset space-y-2.5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer min-h-[34px] min-w-0">
                <input
                  type="checkbox"
                  checked={recordGlucose}
                  onChange={(e) => setRecordGlucose(e.target.checked)}
                  className="w-5 h-5 accent-[#38D98A] rounded shrink-0"
                />
                <Droplet className="w-4 h-4 text-[#57D6FF] shrink-0" />
                <span className="text-sm font-bold text-[#FFF7DF]">
                  血糖{' '}
                  <span className="text-xs font-semibold text-[#93A0C8] whitespace-nowrap">
                    (mg/dL)
                  </span>
                </span>
              </label>
              {recordGlucose && (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-sm whitespace-nowrap shrink-0 border ${
                    liveGlucoseEval.level === 'danger'
                      ? 'bg-[#3C1323] text-[#FF8FA3] border-[#FF5C77]'
                      : liveGlucoseEval.level === 'warning'
                      ? 'bg-[#3A2910] text-[#FFE08A] border-[#F7C352]'
                      : 'bg-[#103527] text-[#6CF0AD] border-[#38D98A]'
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
                  className="h-10 rounded-md bg-[#1A244A] border-2 border-[#425592] text-xs font-clinical font-bold text-[#FFF7DF] flex items-center justify-center"
                >
                  -5
                </button>
                <button
                  type="button"
                  aria-label="減少血糖 1"
                  onClick={() => setGlucoseVal((v) => Math.max(40, v - 1))}
                  className="h-10 rounded-md bg-[#1A244A] border-2 border-[#425592] text-[#FFF7DF] flex items-center justify-center"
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
                  className="w-full min-w-0 h-11 px-1 text-center font-clinical text-xl font-bold text-[#FFE599] bg-[#070B19] border-2 border-[#E4BE64] rounded-md focus:outline-none focus:border-[#38D98A]"
                />
                <button
                  type="button"
                  aria-label="增加血糖 1"
                  onClick={() => setGlucoseVal((v) => Math.min(600, v + 1))}
                  className="h-10 rounded-md bg-[#1A244A] border-2 border-[#425592] text-[#FFF7DF] flex items-center justify-center"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGlucoseVal((v) => Math.min(600, v + 5))}
                  className="h-10 rounded-md bg-[#1A244A] border-2 border-[#425592] text-xs font-clinical font-bold text-[#FFF7DF] flex items-center justify-center"
                >
                  +5
                </button>
              </div>
            )}
          </div>

          {/* BP & Pulse */}
          <div className="p-3.5 rounded-lg well-inset space-y-2.5 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer min-h-[34px] min-w-0">
                <input
                  type="checkbox"
                  checked={recordBP}
                  onChange={(e) => setRecordBP(e.target.checked)}
                  className="w-5 h-5 accent-[#38D98A] rounded shrink-0"
                />
                <HeartPulse className="w-4 h-4 text-[#FF5C77] shrink-0" />
                <span className="text-sm font-bold text-[#FFF7DF]">
                  血壓與脈搏{' '}
                  <span className="text-xs font-semibold text-[#93A0C8] whitespace-nowrap">
                    (mmHg)
                  </span>
                </span>
              </label>
              {recordBP && (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-sm whitespace-nowrap shrink-0 border ${
                    liveBPEval.level === 'danger'
                      ? 'bg-[#3C1323] text-[#FF8FA3] border-[#FF5C77]'
                      : liveBPEval.level === 'warning'
                      ? 'bg-[#3A2910] text-[#FFE08A] border-[#F7C352]'
                      : 'bg-[#103527] text-[#6CF0AD] border-[#38D98A]'
                  }`}
                >
                  {liveBPEval.label}
                </span>
              )}
            </div>

            {recordBP && (
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-[#151D3B] p-2 rounded-md border border-[#314174] text-center min-w-0">
                  <label htmlFor="edit-sbp" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#FFF7DF] block whitespace-nowrap">
                      收縮壓
                    </span>
                    <span className="text-[11px] font-medium text-[#93A0C8] block whitespace-nowrap">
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
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#FF8FA3] bg-[#070B19] rounded-md focus:outline-none focus:ring-2 focus:ring-[#FF5C77]"
                  />
                </div>
                <div className="bg-[#151D3B] p-2 rounded-md border border-[#314174] text-center min-w-0">
                  <label htmlFor="edit-dbp" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#FFF7DF] block whitespace-nowrap">
                      舒張壓
                    </span>
                    <span className="text-[11px] font-medium text-[#93A0C8] block whitespace-nowrap">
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
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#57D6FF] bg-[#070B19] rounded-md focus:outline-none focus:ring-2 focus:ring-[#57D6FF]"
                  />
                </div>
                <div className="bg-[#151D3B] p-2 rounded-md border border-[#314174] text-center min-w-0">
                  <label htmlFor="edit-pulse" className="block mb-1 leading-tight">
                    <span className="text-xs font-bold text-[#FFF7DF] block whitespace-nowrap">
                      脈搏
                    </span>
                    <span className="text-[11px] font-medium text-[#93A0C8] block whitespace-nowrap">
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
                    className="w-full min-w-0 min-h-[42px] px-1 text-center font-clinical text-lg font-bold text-[#6CF0AD] bg-[#070B19] rounded-md focus:outline-none focus:ring-2 focus:ring-[#38D98A]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tags & Note */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#CBD3EC]">狀態標籤與備註</div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LIFE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-md border-2 text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#103527] border-[#38D98A] text-[#6CF0AD]'
                        : 'bg-[#10162E] border-[#314174] text-[#CBD3EC]'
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
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#0A0F21] border-2 border-[#314174] rounded-md text-[#FFF7DF] placeholder:text-[#7E8CB8] focus:outline-none focus:border-[#F7C352]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-md bg-[#3C1323] border border-[#FF5C77] text-xs font-bold text-[#FF9FB0]">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 py-2.5 text-sm sm:text-base font-editorial font-bold text-white rpg-btn-emerald rounded-md flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>儲存修改</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[46px] px-5 py-2.5 text-sm sm:text-base font-bold text-[#CBD3EC] bg-[#162044] hover:bg-[#1E2C59] border-2 border-[#3B4E85] rounded-md"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
