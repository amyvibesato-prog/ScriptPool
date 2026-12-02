import fs from 'node:fs';
import path from 'node:path';
import archiver from 'archiver';

const root = process.cwd();
const releaseDir = path.resolve(root, 'release');
const backupDir = path.resolve(root, 'release-backups');
const inRoot = (candidate) => candidate.startsWith(`${path.resolve(root)}${path.sep}`);

if (!inRoot(releaseDir) || !inRoot(backupDir)) {
  throw new Error('Release paths must stay inside the project folder.');
}
if (!fs.existsSync(releaseDir) || fs.readdirSync(releaseDir).length === 0) {
  console.log('No previous release to back up.');
  process.exit(0);
}

fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupDir, `Scriptpool-${stamp}.zip`);
const output = fs.createWriteStream(backupPath, { flags: 'wx' });
const archive = archiver('zip', { zlib: { level: 3 } });

await new Promise((resolve, reject) => {
  output.once('close', resolve);
  output.once('error', reject);
  archive.once('error', reject);
  archive.pipe(output);
  archive.directory(releaseDir, 'release');
  void archive.finalize();
});

console.log(`Previous release backed up to ${backupPath}`);
