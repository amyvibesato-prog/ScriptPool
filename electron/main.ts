import { app, BrowserWindow, ipcMain, protocol, net, Menu, shell } from 'electron';
import path from 'path';
import { pathToFileURL } from 'url';
import type { LibraryData, Program } from '../src/types';
import {
  loadLibrary,
  saveLibrary,
  exportLibraryDialog,
  importLibraryDialog,
  selectProgramFile,
  selectScreenshotFiles,
  resolveMediaPath,
  copyProgramIntoLibrary,
  writeProgramSource,
} from './libraryStore';
import { mainProcessRunner } from './processRunner';
import { ensureLibraryDirs, getLibraryRoot } from './paths';

const isDev = !app.isPackaged;

let mainWindow: BrowserWindow | null = null;

function createApplicationMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'Файл',
      submenu: [
        { role: 'quit', label: 'Вийти' },
      ],
    },
    {
      label: 'Редагування',
      submenu: [
        { role: 'undo', label: 'Скасувати' },
        { role: 'redo', label: 'Повторити' },
        { type: 'separator' },
        { role: 'cut', label: 'Вирізати' },
        { role: 'copy', label: 'Копіювати' },
        { role: 'paste', label: 'Вставити' },
        { role: 'selectAll', label: 'Вибрати все' },
      ],
    },
    {
      label: 'Вигляд',
      submenu: [
        { role: 'reload', label: 'Оновити' },
        { role: 'resetZoom', label: 'Звичайний масштаб' },
        { role: 'zoomIn', label: 'Збільшити' },
        { role: 'zoomOut', label: 'Зменшити' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'На весь екран' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'Scriptpool',
    autoHideMenuBar: false,
    webPreferences: {
    preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const trustedOrigin = isDev ? 'http://localhost:3000' : 'file://';
    if (!url.startsWith(trustedOrigin)) {
      event.preventDefault();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpc(): void {
  ipcMain.handle('library:load', () => loadLibrary());

  ipcMain.handle('library:save', (_e, data: LibraryData) => {
    saveLibrary(data);
  });

  ipcMain.handle('library:export', (_e, data: LibraryData) => exportLibraryDialog(data));

  ipcMain.handle('library:import', () => importLibraryDialog());

  ipcMain.handle('dialog:select-program-file', () => selectProgramFile());

  ipcMain.handle('dialog:select-screenshots', () => selectScreenshotFiles());

  ipcMain.handle('library:copy-program-file', (_e, payload: { sourcePath: string; programId: string; fileName: string }) =>
    copyProgramIntoLibrary(payload.sourcePath, payload.programId, payload.fileName)
  );

  ipcMain.handle(
    'library:write-program-source',
    (_e, payload: { programId: string; fileName: string; content: string }) =>
      writeProgramSource(payload.programId, payload.fileName, payload.content)
  );

  ipcMain.handle('media:resolve', (_e, stored: string) => resolveMediaPath(stored));

  ipcMain.handle('paths:library-root', () => getLibraryRoot());

  ipcMain.handle('process:launch', (_e, program: Program) => mainProcessRunner.launch(program));

  ipcMain.handle('process:stop', (_e, pid: number) => {
    mainProcessRunner.stopProcess(pid);
  });

  ipcMain.handle('process:list', () => mainProcessRunner.getAll());
}

function wireProcessEvents(): void {
  mainProcessRunner.subscribe((proc) => {
    mainWindow?.webContents.send('process:updated', proc);
  });
}

const hasSingleInstance = app.requestSingleInstanceLock();
if (!hasSingleInstance) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });
}

app.whenReady().then(() => {
  if (!hasSingleInstance) return;
  ensureLibraryDirs();
  app.setAppUserModelId('com.scriptpool.desktop');

  protocol.handle('scriptpool', (request) => {
    const encoded = request.url.replace(/^scriptpool:\/\//, '');
    let filePath = decodeURIComponent(encoded);
    if (process.platform === 'win32' && filePath.startsWith('/')) {
      filePath = filePath.slice(1);
    }
    return net.fetch(pathToFileURL(path.normalize(filePath)).href);
  });

  registerIpc();
  createApplicationMenu();
  wireProcessEvents();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
