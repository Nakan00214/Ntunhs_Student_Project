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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#3E3228]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-4 sm:p-6 border-t-2 sm:border-2 border-[#EADFC9] shadow-2xl techo-paper max-h-[90vh] flex flex-col gap-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DFD3BC] rounded-full mx-auto sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#F2ECE0] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E08A9E] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-[#3E3228] truncate">
                {title}
              </h2>
              <div className="text-xs font-mono text-[#7D6B58] truncate">
                {filename}（UTF-8 Markdown，中文不亂碼、不跑版）
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉匯出視窗"
            className="min-w-[40px] min-h-[40px] -mr-1 rounded-xl text-[#8A7968] hover:text-[#3E3228] hover:bg-[#FAF5EE] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 min-h-[46px] px-4 py-2.5 text-sm sm:text-base font-black text-white bg-[#7BA23F] hover:bg-[#688D32] active:scale-[0.98] rounded-2xl flex items-center justify-center gap-2 shadow-xs whitespace-nowrap"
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
            className="flex-1 min-h-[46px] px-4 py-2.5 text-sm sm:text-base font-black text-[#5D4E37] bg-[#FAF5EE] hover:bg-[#F2ECE0] border-2 border-[#EADFC9] active:scale-[0.98] rounded-2xl flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#4B682E] shrink-0" />
                <span className="text-[#4B682E]">已複製全文！</span>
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
        <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl bg-[#FAF5EE] border-2 border-[#EBE4D8] p-3.5 sm:p-4">
          <pre className="text-xs sm:text-sm font-mono text-[#3E3228] whitespace-pre-wrap break-words leading-relaxed">
            {content}
          </pre>
        </div>

        <div className="text-xs text-[#7D6B58] shrink-0">
          💡 支援直接用記事本、VS Code、Notion、HackMD、Word 或瀏覽器開啟列印，避免 PDF 中文亂碼或表格斷頁。
        </div>
      </div>
    </div>
  );
};
