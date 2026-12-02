import { contextBridge, ipcRenderer } from 'electron';
import type { LibraryData, Program, RunningProcess } from '../src/types';

const electronAPI = {
  isElectron: true as const,

  getLibraryRoot: (): Promise<string> => ipcRenderer.invoke('paths:library-root'),

  libraryLoad: (): Promise<LibraryData> => ipcRenderer.invoke('library:load'),

  librarySave: (data: LibraryData): Promise<void> => ipcRenderer.invoke('library:save', data),

  libraryExport: (data: LibraryData): Promise<boolean> => ipcRenderer.invoke('library:export', data),

  libraryImport: (): Promise<LibraryData | null> => ipcRenderer.invoke('library:import'),

  selectProgramFile: (): Promise<{
    path: string;
    fileName: string;
    fileType: 'exe' | 'py' | 'pyc';
    fileContent?: string;
  } | null> => ipcRenderer.invoke('dialog:select-program-file'),

  selectScreenshots: (): Promise<string[]> => ipcRenderer.invoke('dialog:select-screenshots'),

  copyProgramFile: (sourcePath: string, programId: string, fileName: string): Promise<string> =>
    ipcRenderer.invoke('library:copy-program-file', { sourcePath, programId, fileName }),

  writeProgramSource: (programId: string, fileName: string, content: string): Promise<string> =>
    ipcRenderer.invoke('library:write-program-source', { programId, fileName, content }),

  toMediaUrl: async (stored: string): Promise<string> => {
    if (!stored || stored.startsWith('data:') || stored.startsWith('http')) {
      return stored;
    }
    const abs = await ipcRenderer.invoke('media:resolve', stored);
    return `scriptpool://${encodeURIComponent(abs)}`;
  },

  processLaunch: (program: Program): Promise<RunningProcess> =>
    ipcRenderer.invoke('process:launch', program),

  processStop: (pid: number): Promise<void> => ipcRenderer.invoke('process:stop', pid),

  processList: (): Promise<RunningProcess[]> => ipcRenderer.invoke('process:list'),

  onProcessUpdated: (callback: (proc: RunningProcess) => void): (() => void) => {
    const handler = (_event: Electron.IpcRendererEvent, proc: RunningProcess) => callback(proc);
    ipcRenderer.on('process:updated', handler);
    return () => ipcRenderer.removeListener('process:updated', handler);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
