import type { LibraryData, Program, RunningProcess } from './types';

export interface ScriptpoolElectronAPI {
  isElectron: true;
  getLibraryRoot: () => Promise<string>;
  libraryLoad: () => Promise<LibraryData>;
  librarySave: (data: LibraryData) => Promise<void>;
  libraryExport: (data: LibraryData) => Promise<boolean>;
  libraryImport: () => Promise<LibraryData | null>;
  selectProgramFile: () => Promise<{
    path: string;
    fileName: string;
    fileType: 'exe' | 'py' | 'pyc';
    fileContent?: string;
  } | null>;
  selectScreenshots: () => Promise<string[]>;
  copyProgramFile: (sourcePath: string, programId: string, fileName: string) => Promise<string>;
  writeProgramSource: (programId: string, fileName: string, content: string) => Promise<string>;
  toMediaUrl: (stored: string) => Promise<string>;
  processLaunch: (program: Program) => Promise<RunningProcess>;
  processStop: (pid: number) => Promise<void>;
  processList: () => Promise<RunningProcess[]>;
  onProcessUpdated: (callback: (proc: RunningProcess) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ScriptpoolElectronAPI;
  }
}

export {};
