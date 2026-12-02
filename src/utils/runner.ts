import { Program, RunningProcess, ProcessLog } from '../types';
import { isElectron } from './electron';

type ProcessListener = (process: RunningProcess) => void;

class SimulatedProcessManager {
  private processes: Map<number, RunningProcess> = new Map();
  private listeners: Set<ProcessListener> = new Set();
  private timers: Map<number, ReturnType<typeof setTimeout>[]> = new Map();

  subscribe(listener: ProcessListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(process: RunningProcess) {
    this.processes.set(process.pid, { ...process });
    this.listeners.forEach((l) => l(process));
  }

  getActiveProcesses(): RunningProcess[] {
    return Array.from(this.processes.values()).filter((p) => p.status === 'running');
  }

  getAllProcesses(): RunningProcess[] {
    return Array.from(this.processes.values());
  }

  stopProcess(pid: number): void {
    const proc = this.processes.get(pid);
    if (!proc || proc.status !== 'running') return;

    const timeouts = this.timers.get(pid) || [];
    timeouts.forEach(clearTimeout);
    this.timers.delete(pid);

    const timeStr = new Date().toLocaleTimeString('uk-UA');
    this.notify({
      ...proc,
      status: 'stopped',
      exitCode: 130,
      logs: [
        ...proc.logs,
        {
          id: `log-${Date.now()}`,
          timestamp: timeStr,
          type: 'system',
          message: `[Демо] PID ${pid} зупинено (браузерний режим — запуск не виконується на ПК).`,
        },
      ],
    });
  }

  launch(program: Program): RunningProcess {
    const pid = Math.floor(10000 + Math.random() * 89999);
    const now = new Date();
    const startTimeStr = now.toLocaleTimeString('uk-UA');

    const proc: RunningProcess = {
      pid,
      programId: program.id,
      programName: program.name,
      fileType: program.fileType,
      filePath: program.filePath,
      startedAt: now.toISOString(),
      status: 'running',
      logs: [
        {
          id: `log-${Date.now()}-0`,
          timestamp: startTimeStr,
          type: 'system',
          message:
            '[Демо] Запустіть додаток через Electron (npm run desktop) для справжнього виконання на ПК.',
        },
      ],
    };

    this.notify(proc);
    this.timers.set(pid, []);

    const addTimeout = (fn: () => void, delayMs: number) => {
      const t = setTimeout(fn, delayMs);
      this.timers.get(pid)?.push(t);
    };

    addTimeout(() => {
      const current = this.processes.get(pid);
      if (!current || current.status !== 'running') return;
      this.notify({
        ...current,
        status: 'completed',
        exitCode: 0,
        logs: [
          ...current.logs,
          {
            id: `log-end`,
            timestamp: new Date().toLocaleTimeString('uk-UA'),
            type: 'system',
            message: '[Демо] Імітація завершена.',
          },
        ],
      });
      this.timers.delete(pid);
    }, 1500);

    return proc;
  }
}

class ElectronProcessManager {
  private processes: Map<number, RunningProcess> = new Map();
  private listeners: Set<ProcessListener> = new Set();
  private unsubscribeMain: (() => void) | null = null;

  constructor() {
    const api = window.electronAPI;
    if (api) {
      this.unsubscribeMain = api.onProcessUpdated((proc) => {
        this.processes.set(proc.pid, proc);
        this.listeners.forEach((l) => l(proc));
      });
      void api.processList().then((list) => {
        list.forEach((p) => this.processes.set(p.pid, p));
      });
    }
  }

  subscribe(listener: ProcessListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getActiveProcesses(): RunningProcess[] {
    return this.getAllProcesses().filter((p) => p.status === 'running');
  }

  getAllProcesses(): RunningProcess[] {
    return Array.from(this.processes.values());
  }

  stopProcess(pid: number): void {
    void window.electronAPI?.processStop(pid);
  }

  launch(program: Program): RunningProcess {
    void window.electronAPI?.processLaunch(program).then((proc) => {
      this.processes.set(proc.pid, proc);
      this.listeners.forEach((l) => l(proc));
    });

    const pending: RunningProcess = {
      pid: -Date.now(),
      programId: program.id,
      programName: program.name,
      fileType: program.fileType,
      filePath: program.filePath,
      startedAt: new Date().toISOString(),
      status: 'running',
      logs: [
        {
          id: `log-pending`,
          timestamp: new Date().toLocaleTimeString('uk-UA'),
          type: 'system',
          message: `[Runtime] Запуск «${program.name}»...`,
        },
      ],
    };
    return pending;
  }
}

function createProcessManager() {
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    return new ElectronProcessManager();
  }
  return new SimulatedProcessManager();
}

export const processManager = createProcessManager();
