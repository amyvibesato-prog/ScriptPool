import fs from 'fs';
import path from 'path';
import { app } from 'electron';

export function getLibraryRoot(): string {
  return path.join(app.getPath('userData'), 'library');
}

export function getLibraryDataPath(): string {
  return path.join(getLibraryRoot(), 'library_data.json');
}

export function getAppsDir(): string {
  return path.join(getLibraryRoot(), 'apps');
}

export function getScreenshotsDir(): string {
  return path.join(getLibraryRoot(), 'screenshots');
}

export function ensureLibraryDirs(): void {
  for (const dir of [getLibraryRoot(), getAppsDir(), getScreenshotsDir()]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
