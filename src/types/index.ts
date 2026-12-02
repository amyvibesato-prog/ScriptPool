export type ProgramFileType = 'exe' | 'py' | 'pyc';

export interface Program {
  id: string;
  name: string;
  version: string;
  fileType: ProgramFileType;
  fileName: string;
  filePath: string; // Relative path, e.g. "./library/apps/renamer.py"
  fileContent?: string; // Stored source code for .py or mock description for .exe
  groupId: string;
  icon: string; // SVG icon key or base64/URL
  instructions: string; // Markdown formatted guide
  screenshots: string[]; // Base64 data URLs or relative paths
  addedAt: string;
  lastRunAt?: string;
  runCount: number;
}

export interface Group {
  id: string;
  name: string;
  isCollapsed: boolean;
  order: number;
}

export interface ProcessLog {
  id: string;
  timestamp: string;
  type: 'stdout' | 'stderr' | 'system';
  message: string;
}

export interface RunningProcess {
  pid: number;
  programId: string;
  programName: string;
  fileType: ProgramFileType;
  filePath: string;
  startedAt: string;
  status: 'running' | 'completed' | 'failed' | 'stopped';
  exitCode?: number;
  logs: ProcessLog[];
}

export interface LibraryData {
  version: string;
  lastUpdated: string;
  groups: Group[];
  programs: Program[];
}

/** Дані форми збереження програми (Electron: опційний шлях до файлу на диску) */
export type ProgramSaveInput = Omit<Program, 'id' | 'addedAt' | 'runCount'> & {
  sourceFilePath?: string;
};
