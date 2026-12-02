import React, { useState, useEffect } from 'react';
import { X, Folder, FolderPlus, Check } from 'lucide-react';
import { Group } from '../types';

interface GroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (groupName: string) => void;
  editingGroup?: Group | null;
  isDarkMode?: boolean;
}

export const GroupModal: React.FC<GroupModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingGroup,
  isDarkMode = true,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingGroup) {
      setName(editingGroup.name);
    } else {
      setName('');
    }
    setError('');
  }, [editingGroup, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Введіть назву групи.');
      return;
    }
    onSave(name.trim());
    setName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs select-none">
      <div
        className={`border rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150 transition-colors ${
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
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
              {editingGroup ? <Folder className="w-4 h-4" /> : <FolderPlus className="w-4 h-4" />}
            </div>
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-zinc-900'}`}>
              {editingGroup ? 'Перейменувати групу' : 'Створити нову групу'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 text-xs">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className={`font-semibold ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
              Назва групи
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="наприклад, Офісні утиліти"
              className={`w-full rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none border ${
                isDarkMode
                  ? 'bg-[#27272a] border-zinc-700 text-zinc-100 placeholder:text-zinc-500'
                  : 'bg-zinc-50 border-zinc-300 text-zinc-900 placeholder:text-zinc-400'
              }`}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isDarkMode
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-800'
              }`}
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editingGroup ? 'Зберегти' : 'Створити'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
