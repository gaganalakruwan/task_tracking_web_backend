'use client';

import { auth } from './auth';

export type UserRole = 'ADMIN' | 'MANAGER' | 'MEMBER';

interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export function getCurrentUser(): JwtPayload | null {
  const token = auth.getAccessToken();
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload)) as JwtPayload;
  } catch {
    return null;
  }
}

export function canManageProjects(role: UserRole | undefined): boolean {
  return role === 'ADMIN' || role === 'MANAGER';
}
