import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

/** One JSON-lines log file per run (logs/<date>_<run>.jsonl) plus readable lines on stdout. */
export class RunLog {
  file: string | null = null;
  constructor(private dir: string, private quiet = false) {}

  start(name: string) {
    mkdirSync(this.dir, { recursive: true });
    this.file = join(this.dir, `${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}_${name}.jsonl`);
  }

  write(level: 'info' | 'warn' | 'error', event: string, data: Record<string, unknown> = {}) {
    const row = { t: new Date().toISOString(), level, event, ...data };
    if (this.file) appendFileSync(this.file, JSON.stringify(row) + '\n');
    if (!this.quiet) {
      const short = Object.entries(data)
        .map(([k, v]) => `${k}=${typeof v === 'string' ? v : JSON.stringify(v)}`)
        .join(' ');
      (level === 'info' ? console.log : console.error)(`[${level}] ${event} ${short}`.slice(0, 600));
    }
  }
  info(e: string, d?: Record<string, unknown>) { this.write('info', e, d); }
  warn(e: string, d?: Record<string, unknown>) { this.write('warn', e, d); }
  error(e: string, d?: Record<string, unknown>) { this.write('error', e, d); }
}
