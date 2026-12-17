import React, { useState } from 'react';
import { X, Download, Copy, Check, FileText } from 'lucide-react';
import { downloadMarkdownFile } from '../utils/markdownReportExporter';

interface MarkdownExportModalProps {
  isOpen: boolean;
  title: string;
  filename: string;
  content: string;
  onClose: () => void;
}

export const MarkdownExportModal: React.FC<MarkdownExportModalProps> = ({
  isOpen,
  title,
  filename,
  content,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    downloadMarkdownFile(filename, content);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy via temporary textarea
      const ta = document.createElement('textarea');
      ta.value = content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#111827]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFFF] rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-6 border-t sm:border border-[#CBD5E1] shadow-2xl techo-paper max-h-[90vh] flex flex-col gap-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#94A3B8] rounded-full mx-auto sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#B91C1C] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-editorial text-base sm:text-lg font-bold text-[#111827] truncate">
                {title}
              </h2>
              <div className="text-xs font-clinical text-[#4B5563] truncate">
                {filename}（UTF-8 Markdown，中文不亂碼、不跑版）
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉匯出視窗"
            className="min-w-[40px] min-h-[40px] -mr-1 rounded-xl text-[#4B5563] hover:text-[#111827] hover:bg-[#F1F5F9] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 min-h-[46px] px-4 py-2.5 text-sm sm:text-base font-bold text-white bg-[#166534] hover:bg-[#14532D] active:scale-[0.98] rounded-2xl flex items-center justify-center gap-2 shadow-[0_6px_16px_-6px_rgba(78,122,46,0.5)] whitespace-nowrap"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>已下載 .md 檔案！</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>下載 Markdown (.md)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[46px] px-4 py-2.5 text-sm sm:text-base font-bold text-[#374151] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] active:scale-[0.98] rounded-2xl flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#14532D] shrink-0" />
                <span className="text-[#14532D]">已複製全文！</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" />
                <span>複製 Markdown 文字</span>
              </>
            )}
          </button>
        </div>

        {/* Live Markdown Preview */}
        <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl well-inset p-3.5 sm:p-4">
          <pre className="text-xs sm:text-sm font-mono text-[#111827] whitespace-pre-wrap break-words leading-relaxed">
            {content}
          </pre>
        </div>

        <div className="text-xs text-[#4B5563] shrink-0">
          支援直接用記事本、VS Code、Notion、HackMD、Word 或瀏覽器開啟列印，避免 PDF 中文亂碼或表格斷頁。
        </div>
      </div>
    </div>
  );
};
