import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import type { Program, RunningProcess, ProcessLog } from '../src/types';
import { resolveProgramPath } from './libraryStore';

type ProcessUpdateListener = (process: RunningProcess) => void;

function nowTimeUk(): string {
  return new Date().toLocaleTimeString('uk-UA');
}

function newLog(type: ProcessLog['type'], message: string): ProcessLog {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: nowTimeUk(),
    type,
    message,
  };
}

class MainProcessRunner {
  private processes = new Map<number, RunningProcess>();
  private children = new Map<number, ChildProcess>();
  private listeners = new Set<ProcessUpdateListener>();

  subscribe(listener: ProcessUpdateListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(proc: RunningProcess): void {
    this.processes.set(proc.pid, { ...proc, logs: [...proc.logs] });
    this.listeners.forEach((l) => l(this.processes.get(proc.pid)!));
  }

  getAll(): RunningProcess[] {
    return Array.from(this.processes.values());
  }

  getActive(): RunningProcess[] {
    return this.getAll().filter((p) => p.status === 'running');
  }

  stopProcess(pid: number): void {
    const proc = this.processes.get(pid);
    const child = this.children.get(pid);
    if (!proc || proc.status !== 'running') {
      return;
    }
    if (child && !child.killed) {
      if (process.platform === 'win32') {
        const killer = spawn('taskkill', ['/pid', String(pid), '/f', '/t'], { windowsHide: true });
        killer.on('error', (error) => {
          const current = this.processes.get(pid);
          if (current) {
            this.emit({
              ...current,
              logs: [...current.logs, newLog('stderr', `Не вдалося завершити процес: ${error.message}`)],
            });
          }
        });
      } else {
        child.kill('SIGTERM');
      }
    }
    this.emit({
      ...proc,
      status: 'stopped',
      exitCode: 130,
      logs: [
        ...proc.logs,
        newLog('system', `[Процес перервано користувачем] PID ${pid} зупинено.`),
      ],
    });
    this.children.delete(pid);
  }

  launch(program: Program): RunningProcess {
    const startedAt = new Date().toISOString();
    const placeholderPid = -Date.now();

    let filePath: string;
    try {
      filePath = resolveProgramPath(program);
    } catch (error) {
      const failed: RunningProcess = {
        pid: placeholderPid,
        programId: program.id,
        programName: program.name,
        fileType: program.fileType,
        filePath: program.filePath,
        startedAt,
        status: 'failed',
        exitCode: 1,
        logs: [
          newLog('stderr', error instanceof Error ? error.message : String(error)),
        ],
      };
      this.emit(failed);
      return failed;
    }

    let proc: RunningProcess = {
      pid: placeholderPid,
      programId: program.id,
      programName: program.name,
      fileType: program.fileType,
      filePath,
      startedAt,
      status: 'running',
      logs: [
        newLog(
          'system',
          program.fileType === 'py' || program.fileType === 'pyc'
            ? `[Python] Запуск: "${filePath}"`
            : `[OS] Запуск: "${filePath}"`
        ),
      ],
    };

    let child: ChildProcess;
    const cwd = path.dirname(filePath);

    if (program.fileType === 'py' || program.fileType === 'pyc') {
      const pythonCmd = process.platform === 'win32' ? 'py' : 'python3';
      const args = process.platform === 'win32' ? ['-3', filePath] : [filePath];
      try {
        child = spawn(pythonCmd, args, {
          cwd,
          // Pass the script path as a native process argument. Running through
          // cmd.exe (`shell: true`) splits file paths containing spaces unless
          // they are manually quoted, and Node's argument quoting is bypassed.
          shell: false,
          windowsHide: false,
          env: process.env,
        });
      } catch (error) {
        return this.emitSpawnFailure(program, filePath, startedAt, placeholderPid, error);
      }
    } else {
      try {
        child = spawn(filePath, [], {
          cwd,
          shell: false,
          windowsHide: false,
          env: process.env,
        });
      } catch (error) {
        return this.emitSpawnFailure(program, filePath, startedAt, placeholderPid, error);
      }
    }

    const pid = child.pid ?? Math.floor(10000 + Math.random() * 89999);
    proc = { ...proc, pid };
    this.children.set(pid, child);

    proc.logs.push(
      newLog('system', `[Runtime] PID ${pid}, cwd: ${cwd}`)
    );
    this.emit(proc);

    const appendChunk = (type: 'stdout' | 'stderr', chunk: Buffer) => {
      const text = chunk.toString('utf-8');
      const lines = text.split(/\r?\n/).filter((l) => l.length > 0);
      const current = this.processes.get(pid);
      if (!current || current.status !== 'running') {
        return;
      }
      let logs = current.logs;
      for (const line of lines) {
        logs = [...logs, newLog(type, line)];
      }
      this.emit({ ...current, logs });
    };

    child.stdout?.on('data', (data: Buffer) => appendChunk('stdout', data));
    child.stderr?.on('data', (data: Buffer) => appendChunk('stderr', data));

    child.on('error', (err) => {
      const current = this.processes.get(pid);
      if (!current) {
        return;
      }
      this.emit({
        ...current,
        status: 'failed',
        exitCode: 1,
        logs: [...current.logs, newLog('stderr', `Помилка запуску: ${err.message}`)],
      });
      this.children.delete(pid);
    });

    child.on('close', (code) => {
      const current = this.processes.get(pid);
      if (!current) {
        return;
      }
      if (current.status === 'stopped') {
        this.children.delete(pid);
        return;
      }
      if (current.status !== 'running') {
        this.children.delete(pid);
        return;
      }
      const exitCode = code ?? 1;
      const status = exitCode === 0 ? 'completed' : 'failed';
      this.emit({
        ...current,
        status,
        exitCode,
        logs: [
          ...current.logs,
          newLog(
            'system',
            status === 'completed'
              ? `[Runtime] Процес PID ${pid} завершився з кодом ${exitCode}.`
              : `[Runtime] Процес PID ${pid} завершився з помилкою, код ${exitCode}.`
          ),
        ],
      });
      this.children.delete(pid);
    });

    return this.processes.get(pid)!;
  }

  private emitSpawnFailure(
    program: Program,
    filePath: string,
    startedAt: string,
    pid: number,
    error: unknown,
  ): RunningProcess {
    const failed: RunningProcess = {
      pid,
      programId: program.id,
      programName: program.name,
      fileType: program.fileType,
      filePath,
      startedAt,
      status: 'failed',
      exitCode: 1,
      logs: [
        newLog('stderr', `Не вдалося запустити програму: ${error instanceof Error ? error.message : String(error)}`),
      ],
    };
    this.emit(failed);
    return failed;
  }
}

export const mainProcessRunner = new MainProcessRunner();
