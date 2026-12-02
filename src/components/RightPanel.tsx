import React, { useState } from 'react';
import {
  Play,
  Square,
  Edit3,
  Trash2,
  Terminal,
  FileCode,
  Image as ImageIcon,
  Copy,
  Check,
  Clock,
  Maximize2,
  Plus,
  FolderOpen,
} from 'lucide-react';
import { Program, Group, RunningProcess } from '../types';
import { ProgramIcon } from './ProgramIcon';
import { ScreenshotImage } from './ScreenshotImage';

interface RightPanelProps {
  program: Program | null;
  group?: Group;
  onLaunch: (program: Program) => void;
  onEdit: (program: Program) => void;
  onDelete: (program: Program) => void;
  onViewFile: (program: Program) => void;
  onOpenLightbox: (imageUrl: string, index: number) => void;
  onAddScreenshot: (program: Program) => void;
  currentProcess?: RunningProcess;
  onStopProcess: (pid: number) => void;
  onAddNewProgram?: () => void;
  isDarkMode: boolean;
}

export const RightPanel: React.FC<RightPanelProps> = ({
  program,
  group,
  onLaunch,
  onEdit,
  onDelete,
  onViewFile,
  onOpenLightbox,
  onAddScreenshot,
  currentProcess,
  onStopProcess,
  onAddNewProgram,
  isDarkMode,
}) => {
  const [copiedInstruction, setCopiedInstruction] = useState(false);
  const [activeTab, setActiveTab] = useState<'instruction' | 'console'>('instruction');

  if (!program) {
    return (
      <main
        className={`flex-1 flex flex-col items-center justify-center p-8 select-none transition-colors ${
          isDarkMode ? 'bg-[#121214] text-zinc-400' : 'bg-[#f8fafc] text-zinc-600'
        }`}
      >
        <div className="max-w-md text-center space-y-4">
          <div
            className={`w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center shadow-inner transition-colors ${
              isDarkMode
                ? 'bg-[#1e1e24] border-zinc-800 text-zinc-600'
                : 'bg-white border-zinc-200 text-zinc-400 shadow-sm'
            }`}
          >
            <Terminal className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <h2
              className={`text-lg font-bold transition-colors ${
                isDarkMode ? 'text-zinc-200' : 'text-zinc-900'
              }`}
            >
              Бібліотека Scriptpool
            </h2>
            <p
              className={`text-xs mt-1.5 leading-relaxed transition-colors ${
                isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
              }`}
            >
              Оберіть програму зі списку ліворуч або додайте власну утиліту чи скрипт (.exe / .py).
            </p>
          </div>
          {onAddNewProgram && (
            <button
              onClick={onAddNewProgram}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Додати програму</span>
            </button>
          )}
        </div>
      </main>
    );
  }

  const isRunning = currentProcess?.status === 'running';

  const handleCopyInstructions = () => {
    navigator.clipboard.writeText(program.instructions);
    setCopiedInstruction(true);
    setTimeout(() => setCopiedInstruction(false), 2000);
  };

  return (
    <main
      className={`flex-1 flex flex-col overflow-y-auto custom-scrollbar select-text transition-colors ${
        isDarkMode ? 'bg-[#121214] text-zinc-200' : 'bg-[#f8fafc] text-zinc-800'
      }`}
    >
      {/* Top Banner / Program Details */}
      <section
        className={`p-6 border-b select-none transition-colors ${
          isDarkMode
            ? 'bg-[#18181b]/60 border-[#27272a] backdrop-blur-sm'
            : 'bg-white border-zinc-200 shadow-2xs'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Large Icon + Metadata */}
          <div className="flex items-start gap-4">
            <div
              className={`w-18 h-18 rounded-xl border p-2 flex items-center justify-center shadow-lg shrink-0 transition-colors ${
                isDarkMode
                  ? 'bg-gradient-to-br from-zinc-800 to-zinc-900 border-zinc-700/80 text-blue-400'
                  : 'bg-white border-zinc-200 text-blue-600 shadow-sm'
              }`}
            >
              <ProgramIcon icon={program.icon} className="w-12 h-12" size={48} />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  className={`text-2xl font-bold tracking-tight transition-colors ${
                    isDarkMode ? 'text-white' : 'text-zinc-900'
                  }`}
                >
                  {program.name}
                </h2>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${
                    isDarkMode
                      ? 'bg-zinc-800 text-zinc-300 border-zinc-700'
                      : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                  }`}
                >
                  {program.version}
                </span>
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                    program.fileType === 'py'
                      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                      : 'bg-sky-500/15 text-sky-500 border border-sky-500/30'
                  }`}
                >
                  .{program.fileType}
                </span>
                {group && (
                  <span
                    className={`text-xs flex items-center gap-1 ${
                      isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    <FolderOpen className="w-3 h-3 text-amber-500" />
                    {group.name}
                  </span>
                )}
              </div>

              {/* Relative File Path & Execution Meta */}
              <div
                className={`flex items-center gap-3 text-xs pt-0.5 flex-wrap ${
                  isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
                }`}
              >
                <span
                  className={`font-mono px-2 py-0.5 rounded border text-[11px] ${
                    isDarkMode
                      ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300'
                      : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                  }`}
                >
                  {program.filePath}
                </span>
                {program.lastRunAt && (
                  <span className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3 opacity-70" />
                    Останній запуск:{' '}
                    {new Date(program.lastRunAt).toLocaleTimeString('uk-UA', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                )}
                <span className="text-[11px]">
                  Запусків:{' '}
                  <strong className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}>
                    {program.runCount}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Запустити & Редагувати */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isRunning ? (
              <button
                onClick={() => currentProcess && onStopProcess(currentProcess.pid)}
                className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-rose-600/30 transition-all cursor-pointer animate-pulse"
                title="Зупинити активний процес"
              >
                <Square className="w-4 h-4 fill-white" />
                <span>Зупинити</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  onLaunch(program);
                  setActiveTab('console');
                }}
                className="h-10 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                title={
                  program.fileType === 'py'
                    ? 'Запустити через Python інтерпретатор'
                    : 'Запустити виконуваний файл .exe'
                }
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Запустити</span>
              </button>
            )}

            <button
              onClick={() => onEdit(program)}
              className={`h-10 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-[#27272a] hover:bg-zinc-700 text-zinc-200 border-zinc-700'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 border-zinc-300'
              }`}
              title="Редагувати параметри програми"
            >
              <Edit3 className="w-4 h-4 text-zinc-400" />
              <span>Редагувати</span>
            </button>

            {/* Quick View Code / File */}
            <button
              onClick={() => onViewFile(program)}
              className={`h-10 px-3 rounded-lg border transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-[#27272a] hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border-zinc-700'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-900 border-zinc-300'
              }`}
              title="Переглянути вміст файлу або код"
            >
              <FileCode className="w-4 h-4" />
            </button>

            {/* Delete button */}
            <button
              onClick={() => onDelete(program)}
              className={`h-10 px-3 rounded-lg border transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-zinc-900 hover:bg-rose-950/60 text-zinc-400 hover:text-rose-400 border-zinc-800 hover:border-rose-900'
                  : 'bg-zinc-100 hover:bg-rose-50 text-zinc-500 hover:text-rose-600 border-zinc-200 hover:border-rose-300'
              }`}
              title="Видалити програму з бібліотеки"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Screenshot Gallery */}
      <section
        className={`px-6 py-4 border-b select-none transition-colors ${
          isDarkMode ? 'bg-[#151518]/50 border-[#27272a]' : 'bg-white border-zinc-200'
        }`}
      >
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-blue-500" />
            <h3
              className={`text-xs font-bold uppercase tracking-wider ${
                isDarkMode ? 'text-zinc-300' : 'text-zinc-700'
              }`}
            >
              Галерея скріншотів ({program.screenshots.length})
            </h3>
          </div>
          <button
            onClick={() => onAddScreenshot(program)}
            className="text-[11px] font-medium text-blue-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>Додати скріншот</span>
          </button>
        </div>

        {/* Horizontal strip */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {program.screenshots.length === 0 ? (
            <div
              className={`h-28 w-full border border-dashed rounded-lg flex flex-col items-center justify-center text-xs gap-1.5 transition-colors ${
                isDarkMode
                  ? 'border-zinc-800 text-zinc-500 bg-zinc-900/30'
                  : 'border-zinc-300 text-zinc-400 bg-zinc-50'
              }`}
            >
              <ImageIcon className="w-6 h-6 opacity-60" />
              <span>Скріншоти ще не додані</span>
              <button
                onClick={() => onAddScreenshot(program)}
                className="text-blue-500 hover:underline text-[11px]"
              >
                + Завантажити перше зображення
              </button>
            </div>
          ) : (
            program.screenshots.map((shot, idx) => (
              <div
                key={idx}
                onClick={() => onOpenLightbox(shot, idx)}
                className={`group relative shrink-0 w-52 h-30 rounded-lg overflow-hidden border cursor-pointer shadow-xs transition-all ${
                  isDarkMode
                    ? 'border-zinc-800 hover:border-blue-500 bg-zinc-900'
                    : 'border-zinc-200 hover:border-blue-500 bg-zinc-100'
                }`}
              >
                <ScreenshotImage
                  stored={shot}
                  alt={`Скріншот ${idx + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-xs font-medium">
                  <Maximize2 className="w-4 h-4" />
                  <span>Збільшити</span>
                </div>
                <span className="absolute bottom-1 right-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-zinc-300 font-mono">
                  {idx + 1}/{program.screenshots.length}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Content Tabs: Інструкція vs Консоль / Термінал запуску */}
      <section className="flex-1 p-6 space-y-4">
        {/* Tab switchers */}
        <div
          className={`flex items-center justify-between border-b pb-2 ${
            isDarkMode ? 'border-[#27272a]' : 'border-zinc-200'
          }`}
        >
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveTab('instruction')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'instruction'
                  ? isDarkMode
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                  : isDarkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <span>Інструкція до програми</span>
            </button>

            <button
              onClick={() => setActiveTab('console')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'console'
                  ? isDarkMode
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                  : isDarkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Консоль процесу</span>
              {currentProcess && (
                <span
                  className={`w-2 h-2 rounded-full ${
                    isRunning ? 'bg-emerald-500 animate-ping' : 'bg-zinc-400'
                  }`}
                />
              )}
            </button>
          </div>

          {activeTab === 'instruction' && (
            <button
              onClick={handleCopyInstructions}
              className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded border cursor-pointer transition-colors ${
                isDarkMode
                  ? 'text-zinc-400 hover:text-zinc-200 bg-[#27272a] border-zinc-700'
                  : 'text-zinc-600 hover:text-zinc-900 bg-white border-zinc-200 shadow-2xs'
              }`}
            >
              {copiedInstruction ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Скопійовано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Копіювати текст</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Tab 1: Instruction Guide */}
        {activeTab === 'instruction' && (
          <div
            className={`border rounded-xl p-5 shadow-2xs leading-relaxed font-sans text-sm transition-colors ${
              isDarkMode
                ? 'bg-[#18181b] border-[#27272a] text-zinc-300'
                : 'bg-white border-zinc-200 text-zinc-700 shadow-sm'
            }`}
          >
            {program.instructions ? (
              <div className="space-y-3 prose max-w-none">
                {program.instructions.split('\n').map((line, idx) => {
                  if (line.startsWith('### ')) {
                    return (
                      <h4
                        key={idx}
                        className={`text-base font-bold pt-2 first:pt-0 border-b pb-1 ${
                          isDarkMode
                            ? 'text-white border-zinc-800'
                            : 'text-zinc-900 border-zinc-200'
                        }`}
                      >
                        {line.replace('### ', '')}
                      </h4>
                    );
                  }
                  if (line.startsWith('## ')) {
                    return (
                      <h3
                        key={idx}
                        className={`text-lg font-bold pt-2 first:pt-0 border-b pb-1 ${
                          isDarkMode
                            ? 'text-white border-zinc-800'
                            : 'text-zinc-900 border-zinc-200'
                        }`}
                      >
                        {line.replace('## ', '')}
                      </h3>
                    );
                  }
                  if (line.startsWith('- ')) {
                    return (
                      <li
                        key={idx}
                        className={`ml-4 list-disc ${
                          isDarkMode ? 'text-zinc-300' : 'text-zinc-700'
                        }`}
                      >
                        {line.replace('- ', '')}
                      </li>
                    );
                  }
                  if (line.match(/^\d+\.\s/)) {
                    return (
                      <p
                        key={idx}
                        className={`ml-2 font-medium ${
                          isDarkMode ? 'text-zinc-300' : 'text-zinc-700'
                        }`}
                      >
                        {line}
                      </p>
                    );
                  }
                  if (line.trim() === '') {
                    return <div key={idx} className="h-2" />;
                  }
                  return (
                    <p
                      key={idx}
                      className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}
                    >
                      {line}
                    </p>
                  );
                })}
              </div>
            ) : (
              <p
                className={`italic text-xs ${
                  isDarkMode ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                Інструкцію до цієї програми ще не додано. Натисніть «Редагувати», щоб додати опис та кроки.
              </p>
            )}
          </div>
        )}

        {/* Tab 2: Execution Console */}
        {activeTab === 'console' && (
          <div
            className={`border rounded-xl overflow-hidden shadow-inner font-mono text-xs flex flex-col h-72 transition-colors ${
              isDarkMode
                ? 'bg-[#0e0e11] border-[#27272a]'
                : 'bg-zinc-950 border-zinc-800 text-zinc-100'
            }`}
          >
            {/* Console Header Bar */}
            <div
              className={`px-4 py-2 border-b flex items-center justify-between select-none ${
                isDarkMode
                  ? 'bg-[#18181b] border-[#27272a] text-zinc-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-semibold text-[11px] text-zinc-200">
                  {program.fileName}
                </span>
                {currentProcess && (
                  <span className="text-[10px] text-zinc-400">
                    (PID: {currentProcess.pid})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {currentProcess && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      currentProcess.status === 'running'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : currentProcess.status === 'completed'
                        ? 'bg-zinc-800 text-zinc-300'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    Статус: {currentProcess.status}
                  </span>
                )}

                {isRunning && (
                  <button
                    onClick={() => onStopProcess(currentProcess.pid)}
                    className="text-[10px] text-rose-400 hover:text-rose-300 font-sans cursor-pointer underline"
                  >
                    Зупинити процес
                  </button>
                )}
              </div>
            </div>

            {/* Console Output Area */}
            <div className="flex-1 p-3 overflow-y-auto space-y-1.5 custom-scrollbar text-zinc-300">
              {!currentProcess ? (
                <div className="text-zinc-500 italic py-8 text-center">
                  Програма ще не запускалася. Натисніть кнопку «Запустити» для старту виконання.
                </div>
              ) : currentProcess.logs.length === 0 ? (
                <div className="text-zinc-500 italic">Очікування виводу потоку...</div>
              ) : (
                currentProcess.logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-2 leading-tight">
                    <span className="text-zinc-600 select-none shrink-0 text-[10px]">
                      [{log.timestamp}]
                    </span>
                    <span
                      className={`break-all ${
                        log.type === 'stderr'
                          ? 'text-rose-400 font-bold'
                          : log.type === 'system'
                          ? 'text-blue-400 font-semibold'
                          : 'text-zinc-200'
                      }`}
                    >
                      {log.message}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
