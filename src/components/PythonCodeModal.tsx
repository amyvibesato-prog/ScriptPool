import React, { useState } from 'react';
import { X, Copy, Check, Download, Terminal, Code2 } from 'lucide-react';
import { PYTHON_CUSTOMTKINTER_CODE } from '../data/pythonCustomTkinterScript';
import { downloadFile } from '../utils/storage';

interface PythonCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const PythonCodeModal: React.FC<PythonCodeModalProps> = ({
  isOpen,
  onClose,
  isDarkMode = true,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(PYTHON_CUSTOMTKINTER_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    downloadFile(PYTHON_CUSTOMTKINTER_CODE, 'scriptpool_app.py', 'text/x-python');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs select-none">
      <div
        className={`border rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors ${
          isDarkMode
            ? 'bg-[#18181b] border-[#27272a] text-zinc-100'
            : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-4 border-b flex items-center justify-between transition-colors ${
            isDarkMode ? 'bg-[#1f1f23] border-[#27272a]' : 'bg-zinc-50 border-zinc-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-500 border border-blue-500/30 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`text-sm font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
                <span>Scriptpool Desktop — Код Python (CustomTkinter)</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Ready to Run
                </span>
              </h3>
              <p className={`text-[11px] ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Повний нативний скрипт desktop-додатку з неблокуючим запуском .exe та .py
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border cursor-pointer transition-colors ${
                isDarkMode
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Скопійовано!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копіювати код</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/30 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Завантажити app.py</span>
            </button>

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

        {/* Quick Instructions banner */}
        <div
          className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-mono transition-colors ${
            isDarkMode
              ? 'bg-[#121214] border-[#27272a] text-zinc-300'
              : 'bg-zinc-100 border-zinc-200 text-zinc-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-emerald-500" />
            <span>Швидкий запуск на вашому ПК:</span>
            <span
              className={`px-2 py-0.5 rounded select-text ${
                isDarkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-white border border-zinc-300 text-zinc-900'
              }`}
            >
              pip install customtkinter pillow && python app.py
            </span>
          </div>
          <span className="text-[11px] opacity-75 font-sans hidden sm:inline">
            Портативний режим (JSON + відносні шляхи)
          </span>
        </div>

        {/* Code Content View */}
        <div
          className={`flex-1 overflow-y-auto p-4 font-mono text-xs custom-scrollbar select-text transition-colors ${
            isDarkMode ? 'bg-[#0e0e11] text-zinc-300' : 'bg-zinc-950 text-zinc-100'
          }`}
        >
          <pre className="leading-relaxed whitespace-pre-wrap">{PYTHON_CUSTOMTKINTER_CODE}</pre>
        </div>
      </div>
    </div>
  );
};
