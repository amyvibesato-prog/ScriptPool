import { isElectron } from './electron';

const mediaUrlCache = new Map<string, string>();

export async function resolveMediaSrc(stored: string): Promise<string> {
  if (!stored || stored.startsWith('data:') || stored.startsWith('http')) {
    return stored;
  }
  if (!isElectron()) {
    return stored;
  }
  const cached = mediaUrlCache.get(stored);
  if (cached) {
    return cached;
  }
  const url = await window.electronAPI!.toMediaUrl(stored);
  mediaUrlCache.set(stored, url);
  return url;
}
