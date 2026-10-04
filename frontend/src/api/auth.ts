import { get, post } from './client';
import type { LoginPayload, Utente } from '../types';

export const login = (payload: LoginPayload): Promise<Utente> =>
  post<Utente>('/api/auth/login', payload);

export const logout = (): Promise<void> =>
  post<void>('/api/auth/logout');

export const me = (): Promise<Utente> =>
  get<Utente>('/api/auth/me');
