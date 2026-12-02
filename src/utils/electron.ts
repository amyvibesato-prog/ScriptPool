export function isElectron(): boolean {
  return typeof window !== 'undefined' && window.electronAPI?.isElectron === true;
}

export function getElectronAPI() {
  return window.electronAPI;
}
