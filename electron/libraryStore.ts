import fs from 'fs';
import path from 'path';
import os from 'os';
import { pipeline } from 'stream/promises';
import archiver from 'archiver';
import yauzl from 'yauzl';
import { dialog } from 'electron';
import type { LibraryData, Program } from '../src/types';
import { DEFAULT_GROUPS, DEFAULT_PROGRAMS } from '../src/data/defaultData';
import {
  ensureLibraryDirs,
  getAppsDir,
  getLibraryDataPath,
  getLibraryRoot,
  getScreenshotsDir,
} from './paths';

function defaultLibrary(): LibraryData {
  return {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    groups: DEFAULT_GROUPS,
    programs: DEFAULT_PROGRAMS,
  };
}

export function loadLibrary(): LibraryData {
  ensureLibraryDirs();
  const dataPath = getLibraryDataPath();
  if (!fs.existsSync(dataPath)) {
    const initial = defaultLibrary();
    saveLibrary(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(dataPath, 'utf-8');
    const parsed = JSON.parse(raw) as LibraryData;
    if (Array.isArray(parsed.groups) && Array.isArray(parsed.programs)) {
      return parsed;
    }
  } catch (err) {
    console.error('libraryStore.loadLibrary:', err);
  }
  const fallback = defaultLibrary();
  saveLibrary(fallback);
  return fallback;
}

export function saveLibrary(data: LibraryData): void {
  ensureLibraryDirs();
  const updated: LibraryData = {
    ...data,
    lastUpdated: new Date().toISOString(),
  };
  fs.writeFileSync(getLibraryDataPath(), JSON.stringify(updated, null, 2), 'utf-8');
}

export function resolveProgramPath(program: Program): string {
  const appsDir = getAppsDir();
  if (program.filePath && path.isAbsolute(program.filePath)) {
    if (fs.existsSync(program.filePath)) {
      return program.filePath;
    }
  }
  const relativeCandidate = program.filePath?.replace(/^\.\//, '') ?? '';
  const fromRelative = path.join(getLibraryRoot(), relativeCandidate);
  if (relativeCandidate && fs.existsSync(fromRelative)) {
    return fromRelative;
  }
  const byId = path.join(appsDir, `${program.id}_${program.fileName}`);
  if (fs.existsSync(byId)) {
    return byId;
  }
  const byName = path.join(appsDir, program.fileName);
  if (fs.existsSync(byName)) {
    return byName;
  }
  if (program.fileType === 'py' && program.fileContent) {
    const dest = path.join(appsDir, `${program.id}_${program.fileName}`);
    fs.writeFileSync(dest, program.fileContent, 'utf-8');
    return dest;
  }
  throw new Error(`Файл програми не знайдено: ${program.fileName}`);
}

export function writeProgramSource(programId: string, fileName: string, content: string): string {
  ensureLibraryDirs();
  const dest = path.join(getAppsDir(), `${programId}_${fileName}`);
  fs.writeFileSync(dest, content, 'utf-8');
  return dest;
}

export function copyProgramIntoLibrary(sourcePath: string, programId: string, fileName: string): string {
  ensureLibraryDirs();
  const dest = path.join(getAppsDir(), `${programId}_${fileName}`);
  fs.copyFileSync(sourcePath, dest);
  return dest;
}

export function importScreenshotFile(sourcePath: string): string {
  ensureLibraryDirs();
  const base = path.basename(sourcePath);
  const unique = `${Date.now()}_${base}`;
  const dest = path.join(getScreenshotsDir(), unique);
  fs.copyFileSync(sourcePath, dest);
  return path.join('screenshots', unique).replace(/\\/g, '/');
}

export function resolveMediaPath(stored: string): string {
  if (!stored || stored.startsWith('data:') || stored.startsWith('http')) {
    return stored;
  }
  const normalized = stored.replace(/^\.\//, '').replace(/\\/g, '/');
  const abs = path.isAbsolute(normalized)
    ? normalized
    : path.join(getLibraryRoot(), normalized);
  return path.normalize(abs);
}

export async function exportLibraryDialog(data: LibraryData): Promise<boolean> {
  const result = await dialog.showSaveDialog({
    title: 'Створити переносний архів Scriptpool',
    defaultPath: `scriptpool_backup_${new Date().toISOString().slice(0, 10)}.zip`,
    filters: [{ name: 'Архів Scriptpool', extensions: ['zip'] }],
  });
  if (result.canceled || !result.filePath) {
    return false;
  }

  const portableData = JSON.parse(JSON.stringify(data)) as LibraryData;
  const assets: Array<{ source: string; archivePath: string }> = [];
  for (let programIndex = 0; programIndex < portableData.programs.length; programIndex += 1) {
    const program = portableData.programs[programIndex];
    const programArchivePath = `assets/programs/${String(programIndex).padStart(5, '0')}.${program.fileType}`;
    let programSource: string;
    try {
      programSource = resolveProgramPath(program);
    } catch {
      throw new Error(`Не вдалося додати «${program.name}» до архіву: файл «${program.fileName}» не знайдено.`);
    }
    assets.push({ source: programSource, archivePath: programArchivePath });
    program.filePath = `scriptpool-asset:${programArchivePath}`;

    for (let screenshotIndex = 0; screenshotIndex < program.screenshots.length; screenshotIndex += 1) {
      const screenshot = program.screenshots[screenshotIndex];
      if (!screenshot || screenshot.startsWith('data:') || /^https?:\/\//i.test(screenshot)) continue;
      const source = resolveMediaPath(screenshot);
      if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
        throw new Error(`Не вдалося додати фото до архіву програми «${program.name}»: файл не знайдено.`);
      }
      const extension = path.extname(source).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(extension)) {
        throw new Error(`Непідтримуваний формат фото «${path.basename(source)}».`);
      }
      const screenshotArchivePath = `assets/screenshots/${String(programIndex).padStart(5, '0')}/${String(screenshotIndex).padStart(5, '0')}${extension}`;
      assets.push({ source, archivePath: screenshotArchivePath });
      program.screenshots[screenshotIndex] = `scriptpool-asset:${screenshotArchivePath}`;
    }
  }

  const manifest = { format: 'scriptpool-portable-backup', version: 1, library: portableData };
  await new Promise<void>((resolve, reject) => {
    const output = fs.createWriteStream(result.filePath!);
    const archive = archiver('zip', { zlib: { level: 6 } });
    output.once('close', resolve);
    output.once('error', reject);
    archive.once('error', reject);
    archive.pipe(output);
    archive.append(JSON.stringify(manifest, null, 2), { name: 'scriptpool-library.json' });
    for (const asset of assets) archive.file(asset.source, { name: asset.archivePath });
    void archive.finalize();
  });
  return true;
}

export async function importLibraryDialog(): Promise<LibraryData | null> {
  const result = await dialog.showOpenDialog({
    title: 'Імпорт архіву Scriptpool',
    filters: [
      { name: 'Архів Scriptpool або старий JSON backup', extensions: ['zip', 'json'] },
      { name: 'Архів Scriptpool', extensions: ['zip'] },
      { name: 'Старий backup JSON', extensions: ['json'] },
    ],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths[0]) {
    return null;
  }
  const selectedPath = result.filePaths[0];
  if (path.extname(selectedPath).toLowerCase() !== '.zip') {
    const parsed = JSON.parse(fs.readFileSync(selectedPath, 'utf-8')) as LibraryData;
    if (!Array.isArray(parsed.groups) || !Array.isArray(parsed.programs)) {
      throw new Error('Некоректний формат резервної копії бібліотеки.');
    }
    saveLibrary(parsed);
    return parsed;
  }
  return importPortableArchive(selectedPath);
}

type ZipEntry = yauzl.Entry;

function listZipEntries(zipPath: string): Promise<{ zip: yauzl.ZipFile; entries: Map<string, ZipEntry> }> {
  return new Promise((resolve, reject) => {
    yauzl.open(zipPath, { lazyEntries: true, autoClose: false }, (error, zip) => {
      if (error || !zip) return reject(error ?? new Error('Не вдалося відкрити архів.'));
      const entries = new Map<string, ZipEntry>();
      zip.on('error', reject);
      zip.on('entry', (entry) => {
        if (entries.has(entry.fileName)) {
          zip.close();
          reject(new Error(`В архіві є повторний файл «${entry.fileName}».`));
          return;
        }
        entries.set(entry.fileName, entry);
        zip.readEntry();
      });
      zip.on('end', () => resolve({ zip, entries }));
      zip.readEntry();
    });
  });
}

function readZipEntry(zip: yauzl.ZipFile, entry: ZipEntry, maxBytes = 64 * 1024 * 1024): Promise<Buffer> {
  if (entry.uncompressedSize > maxBytes) return Promise.reject(new Error('Файл опису в архіві завеликий.'));
  return new Promise((resolve, reject) => {
    zip.openReadStream(entry, (error, stream) => {
      if (error || !stream) return reject(error ?? new Error('Не вдалося прочитати файл з архіву.'));
      const chunks: Buffer[] = [];
      let size = 0;
      stream.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > maxBytes) {
          stream.destroy(new Error('Файл опису в архіві завеликий.'));
          return;
        }
        chunks.push(chunk);
      });
      stream.once('error', reject);
      stream.once('end', () => resolve(Buffer.concat(chunks)));
    });
  });
}

async function importPortableArchive(zipPath: string): Promise<LibraryData> {
  const { zip, entries } = await listZipEntries(zipPath);
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scriptpool-import-'));
  try {
    const manifestEntry = entries.get('scriptpool-library.json');
    if (!manifestEntry) throw new Error('В архіві немає файлу бібліотеки Scriptpool.');
    const manifest = JSON.parse((await readZipEntry(zip, manifestEntry)).toString('utf-8')) as {
      format?: string;
      version?: number;
      library?: LibraryData;
    };
    if (manifest.format !== 'scriptpool-portable-backup' || manifest.version !== 1 ||
        !Array.isArray(manifest.library?.groups) || !Array.isArray(manifest.library?.programs)) {
      throw new Error('Цей ZIP не є переносним архівом Scriptpool або його формат не підтримується.');
    }

    const library = manifest.library;
    const requiredAssets = new Set<string>();
    for (let programIndex = 0; programIndex < library.programs.length; programIndex += 1) {
      const program = library.programs[programIndex];
      if (!program || !['py', 'pyc', 'exe'].includes(program.fileType) || !Array.isArray(program.screenshots)) {
        throw new Error('В архіві є некоректний запис програми.');
      }
      const programPath = `assets/programs/${String(programIndex).padStart(5, '0')}.${program.fileType}`;
      if (program.filePath !== `scriptpool-asset:${programPath}`) {
        throw new Error(`В архіві некоректний шлях до файлу програми «${program.name}».`);
      }
      requiredAssets.add(programPath);

      for (let screenshotIndex = 0; screenshotIndex < program.screenshots.length; screenshotIndex += 1) {
        const screenshot = program.screenshots[screenshotIndex];
        if (typeof screenshot !== 'string' || !screenshot.startsWith('scriptpool-asset:')) continue;
        const assetPath = screenshot.slice('scriptpool-asset:'.length);
        const expectedPrefix = `assets/screenshots/${String(programIndex).padStart(5, '0')}/${String(screenshotIndex).padStart(5, '0')}`;
        if (!['.png', '.jpg', '.jpeg', '.webp', '.gif'].some((ext) => assetPath === `${expectedPrefix}${ext}`)) {
          throw new Error(`В архіві некоректний шлях до фото програми «${program.name}».`);
        }
        requiredAssets.add(assetPath);
      }
    }

    for (const assetPath of requiredAssets) {
      const entry = entries.get(assetPath);
      if (!entry || entry.fileName.endsWith('/')) throw new Error(`В архіві відсутній файл «${assetPath}».`);
      const unixMode = (entry.externalFileAttributes >>> 16) & 0xffff;
      if ((unixMode & 0o170000) === 0o120000) throw new Error('Архів містить неприпустиме символічне посилання.');
      const destination = path.join(stagingDir, ...assetPath.split('/'));
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      const source = await new Promise<NodeJS.ReadableStream>((resolve, reject) => {
        zip.openReadStream(entry, (error, stream) => error || !stream
          ? reject(error ?? new Error(`Не вдалося прочитати «${assetPath}».`))
          : resolve(stream));
      });
      await pipeline(source, fs.createWriteStream(destination, { flags: 'wx' }));
    }

    ensureLibraryDirs();
    for (let programIndex = 0; programIndex < library.programs.length; programIndex += 1) {
      const program = library.programs[programIndex];
      const normalizedName = program.fileName.replace(/\\/g, '/');
      const filename = path.posix.basename(normalizedName);
      if (!filename || filename !== normalizedName || filename === '.' || filename === '..') {
        throw new Error(`Некоректна назва файлу програми «${program.name}».`);
      }
      const archivedPath = path.join(stagingDir, 'assets', 'programs', `${String(programIndex).padStart(5, '0')}.${program.fileType}`);
      const storedPath = path.join(getAppsDir(), `${String(programIndex).padStart(5, '0')}_${filename}`);
      fs.copyFileSync(archivedPath, storedPath);
      program.filePath = storedPath;

      for (let screenshotIndex = 0; screenshotIndex < program.screenshots.length; screenshotIndex += 1) {
        const screenshot = program.screenshots[screenshotIndex];
        if (typeof screenshot !== 'string' || !screenshot.startsWith('scriptpool-asset:')) continue;
        const assetPath = screenshot.slice('scriptpool-asset:'.length);
        const extension = path.extname(assetPath);
        const storedName = `import_${Date.now()}_${programIndex}_${screenshotIndex}${extension}`;
        fs.copyFileSync(path.join(stagingDir, ...assetPath.split('/')), path.join(getScreenshotsDir(), storedName));
        program.screenshots[screenshotIndex] = path.join('screenshots', storedName).replace(/\\/g, '/');
      }
    }
    saveLibrary(library);
    return library;
  } finally {
    zip.close();
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

export async function selectProgramFile(): Promise<{
  path: string;
  fileName: string;
  fileType: 'exe' | 'py' | 'pyc';
  fileContent?: string;
} | null> {
  const result = await dialog.showOpenDialog({
    title: 'Оберіть файл програми',
    filters: [
      { name: 'Програми', extensions: ['exe', 'py', 'pyc'] },
      { name: 'Python', extensions: ['py'] },
      { name: 'Python bytecode', extensions: ['pyc'] },
      { name: 'Executable', extensions: ['exe'] },
    ],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths[0]) {
    return null;
  }
  const filePath = result.filePaths[0];
  const fileName = path.basename(filePath);
  const ext = path.extname(fileName).slice(1).toLowerCase();
  const fileType = ext === 'exe' ? 'exe' : ext === 'pyc' ? 'pyc' : 'py';
  let fileContent: string | undefined;
  if (fileType === 'py') {
    fileContent = fs.readFileSync(filePath, 'utf-8');
  }
  return { path: filePath, fileName, fileType, fileContent };
}

export async function selectScreenshotFiles(): Promise<string[]> {
  const result = await dialog.showOpenDialog({
    title: 'Оберіть скріншоти',
    filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    properties: ['openFile', 'multiSelections'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return [];
  }
  return result.filePaths.map((p) => importScreenshotFile(p));
}
