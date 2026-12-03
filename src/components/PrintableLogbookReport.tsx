import React from 'react';
import { DailyLogEntry, LogbookStats } from '../types/logbook';
import { SLOT_LABELS, evaluateBPStatus, evaluateGlucoseStatus } from '../utils/logbookUtils';

interface PrintableLogbookReportProps {
  logs: DailyLogEntry[];
  stats: LogbookStats;
}

export const PrintableLogbookReport: React.FC<PrintableLogbookReportProps> = ({
  logs,
  stats,
}) => {
  const todayStr = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const sortedLogs = [...logs].sort((a, b) => b.timestamp - a.timestamp).slice(0, 60);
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
  const avgSbp =
    bpLogs.length > 0
      ? Math.round(bpLogs.reduce((acc, l) => acc + (l.systolicBP || 0), 0) / bpLogs.length)
      : null;
  const avgDbp =
    bpLogs.length > 0
      ? Math.round(bpLogs.reduce((acc, l) => acc + (l.diastolicBP || 0), 0) / bpLogs.length)
      : null;

  return (
    <div className="hidden print:block p-6 bg-white text-black max-w-4xl mx-auto space-y-5">
      <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            HealthVibe 居家血糖與血壓回診紀錄本
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            依衛生福利部國健署標準與 2022 台灣高血壓 722 居家量測指引整理（供門診醫師參閱）
          </p>
        </div>
        <div className="text-right text-xs text-slate-600">
          <div>列印日期：{todayStr}</div>
          <div>連續紀錄：{stats.currentStreak} 天 · 累積：{stats.totalLogs} 筆</div>
        </div>
      </div>

      {/* Averages Summary */}
      <div className="grid grid-cols-3 gap-3 border border-slate-300 p-3 rounded-lg bg-slate-50 text-xs">
        <div>
          <div className="text-slate-500 font-bold">近期平均血糖</div>
          <div className="text-lg font-mono font-black mt-0.5">
            {avgGlucose !== null ? `${avgGlucose} mg/dL` : '尚無紀錄'}
          </div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">近期平均血壓</div>
          <div className="text-lg font-mono font-black mt-0.5">
            {avgSbp !== null && avgDbp !== null ? `${avgSbp} / ${avgDbp} mmHg` : '尚無紀錄'}
          </div>
        </div>
        <div>
          <div className="text-slate-500 font-bold">打卡天數 / 總筆數</div>
          <div className="text-lg font-mono font-black mt-0.5">
            {stats.uniqueDays} 天 / {stats.totalLogs} 筆
          </div>
        </div>
      </div>

      {/* Log Table */}
      <table className="w-full text-left text-xs border border-slate-300 border-collapse">
        <thead>
          <tr className="bg-slate-100 border-b border-slate-300">
            <th className="p-2 font-bold">日期 / 時間</th>
            <th className="p-2 font-bold">時段</th>
            <th className="p-2 font-bold">血糖 (mg/dL)</th>
            <th className="p-2 font-bold">血壓 (mmHg)</th>
            <th className="p-2 font-bold">脈搏</th>
            <th className="p-2 font-bold">生活標記與備註</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {sortedLogs.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-4 text-center text-slate-500">
                尚無量測紀錄
              </td>
            </tr>
          ) : (
            sortedLogs.map((log) => {
              const gStatus =
                log.glucose !== undefined ? evaluateGlucoseStatus(log.glucose, log.slot) : null;
              const bStatus =
                log.systolicBP !== undefined && log.diastolicBP !== undefined
                  ? evaluateBPStatus(log.systolicBP, log.diastolicBP)
                  : null;
              return (
                <tr key={log.id}>
                  <td className="p-2 font-mono whitespace-nowrap">
                    {log.dateStr} {log.timeStr}
                  </td>
                  <td className="p-2 whitespace-nowrap">{SLOT_LABELS[log.slot].label}</td>
                  <td className="p-2 font-mono font-bold whitespace-nowrap">
                    {log.glucose !== undefined
                      ? `${log.glucose} (${gStatus?.label})`
                      : '—'}
                  </td>
                  <td className="p-2 font-mono font-bold whitespace-nowrap">
                    {log.systolicBP !== undefined && log.diastolicBP !== undefined
                      ? `${log.systolicBP}/${log.diastolicBP} (${bStatus?.label})`
                      : '—'}
                  </td>
                  <td className="p-2 font-mono whitespace-nowrap">
                    {log.pulse !== undefined ? `${log.pulse}` : '—'}
                  </td>
                  <td className="p-2 text-slate-700">
                    {[...log.tags, log.note].filter(Boolean).join(' · ') || '—'}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      <div className="pt-2 border-t border-slate-300 text-[10px] text-slate-500">
        本表由 HealthVibe Ｑ版健康手帳匯出，僅供個人居家量測追蹤與醫師問診參考。
      </div>
    </div>
  );
};
