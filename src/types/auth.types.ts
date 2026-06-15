import type { UserRole } from './database.types';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  full_name: string;
}

export interface Session {
  user: AuthUser;
  accessToken: string;
  expiresAt: number;
}
