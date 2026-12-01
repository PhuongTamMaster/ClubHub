import { request } from './events';

export interface CurrentUser {
  id: number;
  email: string;
  fullName: string;
  role: 'MEMBER' | 'ORGANIZER';
}

export const getMe = () => request<CurrentUser>('/auth/me');

export const login = (email: string, password: string) =>
  request<CurrentUser>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const logout = () => request<void>('/auth/logout', { method: 'POST' });
