import React from 'react';
import { X, Activity, Square, Terminal } from 'lucide-react';
import { RunningProcess } from '../types';

interface ActiveProcessesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  processes: RunningProcess[];
  onStopProcess: (pid: number) => void;
  onSelectProgram: (programId: string) => void;
  isDarkMode?: boolean;
}

export const ActiveProcessesDrawer: React.FC<ActiveProcessesDrawerProps> = ({
  isOpen,
  onClose,
  processes,
  onStopProcess,
  onSelectProgram,
  isDarkMode = true,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs select-none animate-in fade-in duration-150">
      <div
        className={`w-full max-w-md border-l h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200 transition-colors ${
          isDarkMode ? 'bg-[#18181b] border-[#27272a] text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div
          className={`p-4 border-b flex items-center justify-between transition-colors ${
            isDarkMode ? 'bg-[#1f1f23] border-[#27272a]' : 'bg-zinc-50 border-zinc-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
              Менеджер запущених процесів ({processes.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${
              isDarkMode
                ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Process list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar text-xs">
          {processes.length === 0 ? (
            <div className={`text-center py-16 space-y-2 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              <Terminal className="w-8 h-8 mx-auto opacity-50" />
              <p>Наразі немає активних процесів</p>
              <p className="text-[11px] opacity-75">
                Запустіть будь-яку програму з бібліотеки.
              </p>
            </div>
          ) : (
            processes.map((proc) => {
              const isRunning = proc.status === 'running';

              return (
                <div
                  key={proc.pid}
                  className={`border rounded-lg p-3 space-y-2.5 transition-colors ${
                    isDarkMode
                      ? 'bg-[#202024] border-zinc-800'
                      : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4
                        onClick={() => {
                          onSelectProgram(proc.programId);
                          onClose();
                        }}
                        className={`font-bold hover:text-blue-500 cursor-pointer flex items-center gap-1.5 ${
                          isDarkMode ? 'text-zinc-200' : 'text-zinc-900'
                        }`}
                      >
                        <span>{proc.programName}</span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          (PID: {proc.pid})
                        </span>
                      </h4>
                      <p className="text-[11px] text-zinc-400 font-mono truncate max-w-[240px]">
                        {proc.filePath}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          isRunning
                            ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                            : proc.status === 'completed'
                            ? isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-200 text-zinc-600'
                            : 'bg-rose-500/20 text-rose-500'
                        }`}
                      >
                        {isRunning ? 'Виконується' : proc.status === 'completed' ? 'Завершено' : 'Зупинено'}
                      </span>
                    </div>
                  </div>

                  {/* Latest Log Message */}
                  {proc.logs.length > 0 && (
                    <div
                      className={`p-2 rounded text-[11px] font-mono border truncate ${
                        isDarkMode
                          ? 'bg-[#121214] text-zinc-300 border-zinc-900'
                          : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {proc.logs[proc.logs.length - 1].message}
                    </div>
                  )}

                  <div className={`flex items-center justify-between text-[11px] pt-1 ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                    <span>
                      Старт: {new Date(proc.startedAt).toLocaleTimeString('uk-UA')}
                    </span>

                    {isRunning && (
                      <button
                        onClick={() => onStopProcess(proc.pid)}
                        className="flex items-center gap-1 text-rose-500 hover:text-rose-600 font-medium px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer transition-colors"
                      >
                        <Square className="w-3 h-3 fill-rose-500" />
                        <span>Зупинити</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          className={`p-3 border-t text-[11px] flex items-center justify-between transition-colors ${
            isDarkMode
              ? 'bg-[#161619] border-[#27272a] text-zinc-400'
              : 'bg-zinc-50 border-zinc-200 text-zinc-500'
          }`}
        >
          <span>Всі процеси ізольовані та не блокують роботу меню.</span>
        </div>
      </div>
    </div>
  );
};
