/**
 * Shared Result type for business logic functions.
 * Derived from src/lib/types.ts
 */
import { type Result } from './types';
export type { Result };

export function ok<T>(data: T): Result<T> {
  return { ok: true, data };
}

export function err<T, E = string>(error: E, code?: string): Result<T, E> {
  return { ok: false, error, code };
}

/**
 * Type guard for Result
 */
export function isOk<T, E>(result: Result<T, E>): result is { ok: true; data: T } {
  return result.ok === true;
}

export function isErr<T, E>(result: Result<T, E>): result is { ok: false; error: E; code?: string } {
  return result.ok === false;
}
