import { LibraryData } from '../types';
import { DEFAULT_GROUPS, DEFAULT_PROGRAMS } from '../data/defaultData';
import { isElectron } from './electron';

const STORAGE_KEY = 'scriptpool_library_v2';
const THEME_KEY = 'scriptpool_theme_mode';

function defaultLibraryData(): LibraryData {
  return {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    groups: DEFAULT_GROUPS,
    programs: DEFAULT_PROGRAMS,
  };
}

function loadFromLocalStorage(): LibraryData {
  try {
    if (localStorage.getItem('monofit_library_v1')) {
      localStorage.removeItem('monofit_library_v1');
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LibraryData;
      if (Array.isArray(parsed.groups) && Array.isArray(parsed.programs)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Помилка читання localStorage:', err);
  }

  const initialData = defaultLibraryData();
  saveToLocalStorage(initialData);
  return initialData;
}

function saveToLocalStorage(data: LibraryData): void {
  try {
    const updated = {
      ...data,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Помилка запису в localStorage:', err);
  }
}

/** Синхронне завантаження — лише для браузера; у Electron використовуйте loadLibraryDataAsync */
export function loadLibraryData(): LibraryData {
  if (isElectron()) {
    return defaultLibraryData();
  }
  return loadFromLocalStorage();
}

export async function loadLibraryDataAsync(): Promise<LibraryData> {
  if (isElectron() && window.electronAPI) {
    return window.electronAPI.libraryLoad();
  }
  return loadFromLocalStorage();
}

export function saveLibraryData(data: LibraryData): void {
  if (isElectron()) {
    void window.electronAPI?.librarySave(data);
    return;
  }
  saveToLocalStorage(data);
}

export async function saveLibraryDataAsync(data: LibraryData): Promise<void> {
  if (isElectron() && window.electronAPI) {
    await window.electronAPI.librarySave(data);
    return;
  }
  saveToLocalStorage(data);
}

export async function exportLibraryAsJson(data: LibraryData): Promise<void> {
  if (isElectron() && window.electronAPI) {
    await window.electronAPI.libraryExport(data);
    return;
  }
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `scriptpool_library_backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importLibraryFromJsonFile(
  file: File
): Promise<LibraryData> {
  const text = await fileToText(file);
  const parsed = JSON.parse(text) as LibraryData;
  if (!Array.isArray(parsed.groups) || !Array.isArray(parsed.programs)) {
    throw new Error('Некоректний формат файлу конфігурації бібліотеки.');
  }
  await saveLibraryDataAsync(parsed);
  return parsed;
}

export async function importLibraryBackup(): Promise<LibraryData | null> {
  if (isElectron() && window.electronAPI) {
    return window.electronAPI.libraryImport();
  }
  return null;
}

export function downloadFile(content: string, filename: string, mimeType = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getThemePreference(): 'dark' | 'light' {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  return 'dark';
}

export function setThemePreference(theme: 'dark' | 'light'): void {
  localStorage.setItem(THEME_KEY, theme);
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
    document.body.classList.add('dark');
    document.body.classList.remove('light');
  } else {
    document.documentElement.classList.add('light');
    document.documentElement.classList.remove('dark');
    document.body.classList.add('light');
    document.body.classList.remove('dark');
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

export function fileToText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
}
