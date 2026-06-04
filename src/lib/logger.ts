/**
 * Structured JSON logger for BuildWatch.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  module?: string;
  userId?: string;
  projectId?: string;
  requestId?: string;
  error?: {
    message: string;
    stack?: string;
    code?: string;
  };
  [key: string]: unknown;
}

export function log(
  level: LogLevel,
  message: string,
  meta: Omit<LogEntry, 'level' | 'message'> = {}
): void {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
    ...meta,
  };

  if (process.env.NODE_ENV === 'production') {
    process.stdout.write(JSON.stringify(entry) + '\n');
  } else {
    const color = level === 'error' ? '\x1b[31m' : level === 'warn' ? '\x1b[33m' : '\x1b[36m';
    const reset = '\x1b[0m';
    console[level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log'](
      `${color}[${level.toUpperCase()}]${reset} ${message}`,
      Object.keys(meta).length ? meta : ''
    );
  }
}

export const logger = {
  debug: (msg: string, meta?: Omit<LogEntry, 'level' | 'message'>) => log('debug', msg, meta),
  info: (msg: string, meta?: Omit<LogEntry, 'level' | 'message'>) => log('info', msg, meta),
  warn: (msg: string, meta?: Omit<LogEntry, 'level' | 'message'>) => log('warn', msg, meta),
  error: (msg: string, meta?: Omit<LogEntry, 'level' | 'message'>) => log('error', msg, meta),
};
