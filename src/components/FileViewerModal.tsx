import React, { useState } from 'react';
import { X, FileCode, Binary, Copy, Check, Save } from 'lucide-react';
import { Program } from '../types';

interface FileViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  program: Program | null;
  onSaveContent?: (programId: string, newContent: string) => void;
  isDarkMode?: boolean;
}

export const FileViewerModal: React.FC<FileViewerModalProps> = ({
  isOpen,
  onClose,
  program,
  onSaveContent,
  isDarkMode = true,
}) => {
  if (!isOpen || !program) return null;

  const [content, setContent] = useState(program.fileContent || '');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (onSaveContent) {
      onSaveContent(program.id, content);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs select-none">
      <div
        className={`border rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors ${
          isDarkMode ? 'bg-[#18181b] border-[#27272a] text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-4 border-b flex items-center justify-between transition-colors ${
            isDarkMode ? 'bg-[#1f1f23] border-[#27272a]' : 'bg-zinc-50 border-zinc-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
                isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-100 border-zinc-200'
              }`}
            >
              {program.fileType === 'py' ? (
                <FileCode className="w-4 h-4 text-emerald-500" />
              ) : (
                <Binary className="w-4 h-4 text-sky-500" />
              )}
            </div>
            <div>
              <h3 className={`text-sm font-bold font-mono ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                {program.fileName}
              </h3>
              <p className={`text-[11px] font-mono ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {program.filePath}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {program.fileType === 'py' && onSaveContent && (
              <button
                onClick={handleSave}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm shadow-emerald-600/30"
              >
                {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>{saved ? 'Збережено' : 'Зберегти код'}</span>
              </button>
            )}

            {program.fileType === 'py' && (
              <button
                onClick={handleCopy}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border cursor-pointer transition-colors ${
                  isDarkMode
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-300'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Скопійовано' : 'Копіювати'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors ml-1 ${
                isDarkMode ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div
          className={`flex-1 overflow-y-auto p-4 font-mono text-xs custom-scrollbar select-text transition-colors ${
            isDarkMode ? 'bg-[#0e0e11] text-zinc-200' : 'bg-zinc-950 text-zinc-100'
          }`}
        >
          {program.fileType === 'py' ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-full min-h-[350px] bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-none leading-relaxed"
              spellCheck={false}
            />
          ) : (
            <div className="space-y-4 py-6 text-center">
              <Binary className="w-12 h-12 text-sky-400/80 mx-auto" />
              <div className="space-y-1">
                <p className="text-zinc-100 font-semibold text-sm">Виконуваний бінарний файл Windows PE (.exe)</p>
                <p className="text-zinc-400 text-xs">
                  Бінарні файли не відкриваються як звичайний текст і запускаються безпосередньо операційною системою.
                </p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 max-w-md mx-auto text-left space-y-1 text-[11px] text-zinc-300">
                <p><strong>Формат:</strong> Portable Executable (PE32+ / x86-64)</p>
                <p><strong>Шлях:</strong> <code className="text-zinc-200">{program.filePath}</code></p>
                <p><strong>Прапор виконання:</strong> Direct OS Process Execution</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
