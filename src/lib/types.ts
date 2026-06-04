/**
 * Global types for BuildWatch
 */

export type UserRole = 'owner' | 'proxy' | 'contractor' | 'admin';

export type SessionUser = {
  userId: string;
  role: UserRole;
  email: string;
};

export type Result<T, E = string> =
  | { ok: true; data: T }
  | { ok: false; error: E; code?: string };
