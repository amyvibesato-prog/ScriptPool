import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Download,
  Upload,
  Code2,
  Terminal,
  Activity,
  Layers,
  X,
  RotateCcw,
} from 'lucide-react';
import { RunningProcess } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  activeProcesses: RunningProcess[];
  onOpenProcessesDrawer: () => void;
  onOpenPythonCodeModal: () => void;
  onExportBackup: () => void | Promise<void>;
  onImportBackup: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImportBackupNative?: () => void;
  onResetDefaults: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  isDarkMode,
  onToggleTheme,
  activeProcesses,
  onOpenProcessesDrawer,
  onOpenPythonCodeModal,
  onExportBackup,
  onImportBackup,
  onImportBackupNative,
  onResetDefaults,
}) => {
  const [showBackupMenu, setShowBackupMenu] = useState(false);

  return (
    <header
      className={`h-14 border-b px-4 flex items-center justify-between shrink-0 select-none z-20 transition-colors ${
        isDarkMode
          ? 'bg-[#18181b] border-[#27272a] text-zinc-100'
          : 'bg-white border-zinc-200 text-zinc-900 shadow-xs'
      }`}
    >
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-blue-500/20">
          <Layers className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1
              className={`text-sm font-bold tracking-tight ${
                isDarkMode ? 'text-zinc-100' : 'text-zinc-900'
              }`}
            >
              Scriptpool
            </h1>
            <span
              className={`text-[11px] font-medium px-1.5 py-0.2 rounded border ${
                isDarkMode
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  : 'bg-blue-50 text-blue-600 border-blue-200'
              }`}
            >
              {typeof window !== 'undefined' && window.electronAPI ? 'Windows' : 'Web'}
            </span>
          </div>
          <p
            className={`text-[11px] -mt-0.5 hidden sm:block ${
              isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            Персональна бібліотека .exe та .py
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex-1 max-w-md mx-4">
        <div className="relative">
          <Search
            className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
              isDarkMode ? 'text-zinc-400' : 'text-zinc-400'
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Пошук програми за назвою або групою..."
            className={`w-full text-xs rounded-lg pl-9 pr-8 py-1.5 border focus:border-blue-500 focus:outline-none transition-all ${
              isDarkMode
                ? 'bg-[#27272a]/70 hover:bg-[#27272a] focus:bg-[#27272a] text-zinc-200 border-zinc-700/60 placeholder:text-zinc-500'
                : 'bg-zinc-100 hover:bg-zinc-200/60 focus:bg-white text-zinc-900 border-zinc-300 placeholder:text-zinc-400'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded ${
                isDarkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Actions & Tools */}
      <div className="flex items-center gap-2">
        {/* Active processes indicator button */}
        {activeProcesses.length > 0 && (
          <button
            onClick={onOpenProcessesDrawer}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors animate-pulse"
            title="Переглянути активні фонові процеси"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span>{activeProcesses.length} працює</span>
          </button>
        )}

        {/* Python CustomTkinter Code */}
        <button
          onClick={onOpenPythonCodeModal}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isDarkMode
              ? 'bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border-blue-500/30'
              : 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200'
          }`}
          title="Переглянути та завантажити готовий Python CustomTkinter скрипт"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span className="hidden md:inline">CustomTkinter (.py)</span>
        </button>

        {/* Backup / Export dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowBackupMenu(!showBackupMenu)}
            className={`p-1.5 rounded-lg transition-colors ${
              isDarkMode
                ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
            title="Експорт / Імпорт даних"
          >
            <Download className="w-4 h-4" />
          </button>

          {showBackupMenu && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowBackupMenu(false)}
              />
              <div
                className={`absolute right-0 mt-2 w-52 border rounded-lg shadow-xl py-1 z-40 text-xs ${
                  isDarkMode
                    ? 'bg-[#27272a] border-zinc-700 text-zinc-200'
                    : 'bg-white border-zinc-200 text-zinc-800'
                }`}
              >
                <button
                  onClick={() => {
                    onExportBackup();
                    setShowBackupMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center gap-2 ${
                    isDarkMode ? 'hover:bg-zinc-700/60' : 'hover:bg-zinc-100'
                  }`}
                >
                  <Download className="w-3.5 h-3.5 text-blue-500" />
                  <span>{onImportBackupNative ? 'Експорт повного архіву (.zip)' : 'Експорт бібліотеки (JSON)'}</span>
                </button>
                {onImportBackupNative ? (
                  <button
                    type="button"
                    onClick={() => {
                      onImportBackupNative();
                      setShowBackupMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 ${
                      isDarkMode ? 'hover:bg-zinc-700/60' : 'hover:bg-zinc-100'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Імпорт архіву (.zip) або старого JSON</span>
                  </button>
                ) : (
                  <label
                    className={`w-full text-left px-3 py-2 flex items-center gap-2 cursor-pointer ${
                      isDarkMode ? 'hover:bg-zinc-700/60' : 'hover:bg-zinc-100'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Імпорт бібліотеки (JSON)</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={(e) => {
                        onImportBackup(e);
                        setShowBackupMenu(false);
                      }}
                      className="hidden"
                    />
                  </label>
                )}
                <div
                  className={`h-px my-1 ${
                    isDarkMode ? 'bg-zinc-700' : 'bg-zinc-200'
                  }`}
                />
                <button
                  onClick={() => {
                    if (confirm('Скинути всі програми та групи до початкових?')) {
                      onResetDefaults();
                    }
                    setShowBackupMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center gap-2 text-rose-500 ${
                    isDarkMode ? 'hover:bg-zinc-700/60' : 'hover:bg-zinc-100'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Відновити типові програми</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Dark / Light Mode Toggle Button */}
        <button
          onClick={onToggleTheme}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
            isDarkMode
              ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-400 border-zinc-700'
              : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-300'
          }`}
          title={isDarkMode ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
        >
          {isDarkMode ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline text-zinc-200 text-[11px]">Темна</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-600" />
              <span className="hidden sm:inline text-zinc-800 text-[11px]">Світла</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
