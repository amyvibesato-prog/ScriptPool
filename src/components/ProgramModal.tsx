import React, { useEffect, useState } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  FileCode,
  Binary,
  Check,
} from 'lucide-react';
import { Program, Group, ProgramFileType, ProgramSaveInput } from '../types';
import { PRESET_ICONS } from './ProgramIcon';
import { ScreenshotImage } from './ScreenshotImage';
import { fileToBase64, fileToText } from '../utils/storage';
import { isElectron } from '../utils/electron';

interface ProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (programData: ProgramSaveInput) => void | Promise<void>;
  groups: Group[];
  editingProgram?: Program | null;
  isDarkMode?: boolean;
}

export const ProgramModal: React.FC<ProgramModalProps> = ({
  isOpen,
  onClose,
  onSave,
  groups,
  editingProgram,
  isDarkMode = true,
}) => {
  const isEditing = !!editingProgram;
  const defaultInstructions =
    '### Опис\nКороткий опис функціоналу програми.\n\n### Як користуватися\n1. Крок перший\n2. Крок другий\n\n### Гарячі клавіші\n- `F1` — Довідка';

  const [name, setName] = useState(editingProgram?.name || '');
  const [version, setVersion] = useState(editingProgram?.version || 'v1.0.0');
  const [fileType, setFileType] = useState<ProgramFileType>(editingProgram?.fileType || 'py');
  const [fileName, setFileName] = useState(editingProgram?.fileName || '');
  const [fileContent, setFileContent] = useState(editingProgram?.fileContent || '');
  const [groupId, setGroupId] = useState(editingProgram?.groupId || (groups[0]?.id || ''));
  const [icon, setIcon] = useState(editingProgram?.icon || 'Code');
  const [instructions, setInstructions] = useState(
    editingProgram?.instructions ||
      '### Опис\nКороткий опис функціоналу програми.\n\n### Як користуватися\n1. Крок перший\n2. Крок другий\n\n### Гарячі клавіші\n- `F1` — Довідка'
  );
  const [screenshots, setScreenshots] = useState<string[]>(
    editingProgram?.screenshots || []
  );

  const [errorMsg, setErrorMsg] = useState('');
  const [sourceFilePath, setSourceFilePath] = useState<string | null>(null);
  const [displayFilePath, setDisplayFilePath] = useState(editingProgram?.filePath || '');

  // The modal stays mounted while closed, so useState's initial values become
  // stale when the user selects a different project to edit. Refresh every
  // field from the selected project each time the modal opens.
  useEffect(() => {
    if (!isOpen) return;

    setName(editingProgram?.name ?? '');
    setVersion(editingProgram?.version ?? 'v1.0.0');
    setFileType(editingProgram?.fileType ?? 'py');
    setFileName(editingProgram?.fileName ?? '');
    setFileContent(editingProgram?.fileContent ?? '');
    setGroupId(editingProgram?.groupId ?? groups[0]?.id ?? '');
    setIcon(editingProgram?.icon ?? 'Code');
    setInstructions(editingProgram?.instructions ?? defaultInstructions);
    setScreenshots(editingProgram?.screenshots ?? []);
    setSourceFilePath(null);
    setDisplayFilePath(editingProgram?.filePath ?? '');
    setErrorMsg('');
  }, [isOpen, editingProgram, groups]);

  if (!isOpen) return null;

  const handlePickFromDisk = async () => {
    if (!isElectron() || !window.electronAPI) {
      return;
    }
    const picked = await window.electronAPI.selectProgramFile();
    if (!picked) {
      return;
    }
    setFileName(picked.fileName);
    setFileType(picked.fileType);
    setSourceFilePath(picked.path);
    setDisplayFilePath(picked.path);
    if (picked.fileContent !== undefined) {
      setFileContent(picked.fileContent);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setSourceFilePath(null);
    setDisplayFilePath(`./library/apps/${file.name}`);
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'exe') {
      setFileType('exe');
    } else if (ext === 'py') {
      setFileType('py');
      try {
        const text = await fileToText(file);
        setFileContent(text);
      } catch (err) {
        console.warn('Не вдалося зчитати текст файлу py:', err);
      }
    } else if (ext === 'pyc') {
      setFileType('pyc');
    }
  };

  const handleCustomIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      setIcon(base64);
    } catch (err) {
      console.error('Помилка завантаження іконки:', err);
    }
  };

  const handleAddScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const b64 = await fileToBase64(files[i]);
        newUrls.push(b64);
      }
      setScreenshots((prev) => [...prev, ...newUrls]);
    } catch (err) {
      console.error('Помилка завантаження скріншотів:', err);
    }
  };

  const handleRemoveScreenshot = (index: number) => {
    setScreenshots((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Будь ласка, вкажіть назву програми.');
      return;
    }

    const finalFileName = fileName.trim() || `${name.toLowerCase().replace(/\s+/g, '_')}.${fileType}`;
    const relativeFilePath = `./library/apps/${finalFileName}`;

    void onSave({
      name: name.trim(),
      version: version.trim() || 'v1.0.0',
      fileType,
      fileName: finalFileName,
      filePath: sourceFilePath || displayFilePath || relativeFilePath,
      fileContent: fileType === 'py' ? fileContent : undefined,
      groupId: groupId || groups[0]?.id || '',
      icon: icon || 'Code',
      instructions: instructions.trim(),
      screenshots,
      sourceFilePath: sourceFilePath ?? undefined,
    });
  };

  const handleAddScreenshotsDesktop = async () => {
    if (!window.electronAPI) {
      return;
    }
    const paths = await window.electronAPI.selectScreenshots();
    if (paths.length > 0) {
      setScreenshots((prev) => [...prev, ...paths]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none">
      <div
        className={`border rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors ${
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
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-500 border border-blue-500/30 flex items-center justify-center">
              {fileType === 'py' ? <FileCode className="w-4 h-4" /> : <Binary className="w-4 h-4" />}
            </div>
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
              {isEditing ? 'Редагувати програму' : 'Додати нову програму'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg transition-colors ${
              isDarkMode ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Row 1: Name and Version */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 space-y-1">
              <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Назва програми <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="наприклад, Quick PDF Merger"
                className={`w-full rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none border ${
                  isDarkMode
                    ? 'bg-[#27272a] border-zinc-700 text-zinc-100 placeholder:text-zinc-500'
                    : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400'
                }`}
                required
              />
            </div>

            <div className="space-y-1">
              <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Версія
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0.0"
                className={`w-full rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none border ${
                  isDarkMode
                    ? 'bg-[#27272a] border-zinc-700 text-zinc-100 placeholder:text-zinc-500'
                    : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400'
                }`}
              />
            </div>
          </div>

          {/* Row 2: File Type & File Path */}
          <div
            className={`space-y-2 p-3 rounded-lg border transition-colors ${
              isDarkMode
                ? 'bg-[#202025] border-zinc-800'
                : 'bg-zinc-50 border-zinc-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Файл програми (.exe, .py або .pyc) <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFileType('py')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    fileType === 'py'
                      ? 'bg-emerald-600 text-white'
                      : isDarkMode
                      ? 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      : 'bg-zinc-200 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <FileCode className="w-3 h-3" />
                  <span>Python (.py / .pyc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFileType('exe')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    fileType === 'exe'
                      ? 'bg-sky-600 text-white'
                      : isDarkMode
                      ? 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                      : 'bg-zinc-200 text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Binary className="w-3 h-3" />
                  <span>Виконуваний (.exe)</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder={fileType === 'exe' ? 'utility.exe' : fileType === 'pyc' ? 'script.pyc' : 'script.py'}
                className={`flex-1 rounded-lg px-3 py-2 font-mono text-[11px] focus:border-blue-500 focus:outline-none border ${
                  isDarkMode
                    ? 'bg-[#27272a] border-zinc-700 text-zinc-100 placeholder:text-zinc-500'
                    : 'bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400'
                }`}
              />
              {isElectron() ? (
                <button
                  type="button"
                  onClick={() => void handlePickFromDisk()}
                  className="px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-500 border border-blue-500/40 rounded-lg cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Обрати на диску</span>
                </button>
              ) : (
                <label className="px-3 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-500 border border-blue-500/40 rounded-lg cursor-pointer flex items-center gap-1.5 shrink-0 transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Обрати файл</span>
                  <input
                    type="file"
                    accept={fileType === 'exe' ? '.exe' : '.py,.pyc'}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className={`text-[10px] ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              {isElectron() ? 'Шлях до файлу: ' : 'Шлях у бібліотеці: '}
              <code className={`font-mono break-all ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                {displayFilePath ||
                  `./library/apps/${fileName || `${name.toLowerCase().replace(/\s+/g, '_') || 'app'}.${fileType}`}`}
              </code>
            </p>
          </div>

          {/* Row 3: Group Selection */}
          <div className="space-y-1">
            <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
              Група <span className="text-rose-500">*</span>
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className={`w-full rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none border cursor-pointer ${
                isDarkMode
                  ? 'bg-[#27272a] border-zinc-700 text-zinc-100'
                  : 'bg-zinc-50 border-zinc-300 text-zinc-900'
              }`}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Row 4: Icon Selector */}
          <div className="space-y-2">
            <label className={`font-semibold flex items-center justify-between ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
              <span>Іконка програми</span>
              <label className="text-[11px] text-blue-500 hover:underline cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Завантажити власну іконку (PNG / ICO)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomIconUpload}
                  className="hidden"
                />
              </label>
            </label>

            <div
              className={`grid grid-cols-7 gap-2 p-2.5 rounded-lg border transition-colors ${
                isDarkMode
                  ? 'bg-[#202025] border-zinc-800'
                  : 'bg-zinc-50 border-zinc-200'
              }`}
            >
              {PRESET_ICONS.map((item) => {
                const isSelected = icon === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setIcon(item.key)}
                    className={`p-2 rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-blue-500'
                        : isDarkMode
                        ? 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                        : 'border-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200'
                    }`}
                    title={item.label}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="text-[9px] truncate max-w-full opacity-80">
                      {item.key}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 5: Instructions (Markdown) */}
          <div className="space-y-1">
            <label className={`font-semibold flex items-center justify-between ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
              <span>Інструкція до програми</span>
              <span className={`text-[10px] font-normal ${isDarkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                Підтримує заголовки (###), списки (-) та код (`)
              </span>
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              placeholder="Вкажіть покрокову інструкцію, параметри, гарячі клавіші..."
              className={`w-full rounded-lg p-3 font-sans text-xs focus:border-blue-500 focus:outline-none custom-scrollbar border ${
                isDarkMode
                  ? 'bg-[#27272a] border-zinc-700 text-zinc-100 placeholder:text-zinc-500'
                  : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400'
              }`}
            />
          </div>

          {/* Row 6: Screenshots */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                Скріншоти програми ({screenshots.length})
              </label>
              {isElectron() ? (
                <button
                  type="button"
                  onClick={() => void handleAddScreenshotsDesktop()}
                  className="text-[11px] text-blue-500 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>+ Додати зображення</span>
                </button>
              ) : (
                <label className="text-[11px] text-blue-500 hover:underline cursor-pointer flex items-center gap-1">
                  <Plus className="w-3 h-3" />
                  <span>+ Додати зображення</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleAddScreenshots}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {screenshots.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
                {screenshots.map((s, idx) => (
                  <div
                    key={idx}
                    className={`relative shrink-0 w-24 h-16 rounded-md overflow-hidden border group ${
                      isDarkMode ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-300 bg-zinc-100'
                    }`}
                  >
                    <ScreenshotImage stored={s} alt="thumb" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveScreenshot(idx)}
                      className="absolute top-1 right-1 p-1 rounded bg-black/80 text-rose-400 hover:text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Modal Footer */}
        <div
          className={`p-4 border-t flex items-center justify-end gap-2 transition-colors ${
            isDarkMode ? 'bg-[#1f1f23] border-[#27272a]' : 'bg-zinc-50 border-zinc-200'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              isDarkMode
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-800'
            }`}
          >
            Скасувати
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Зберегти зміни' : 'Додати програму'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
