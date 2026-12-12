import type { AuthUser, LoginValues, RegisterValues } from '@/types/auth';
import { http } from '@/utils/axiosInstance';

export const registerRequest = (values: RegisterValues) =>
  http.post<{ user: AuthUser }>('/auth/register', values).then(({ data }) => data.user);

export const loginRequest = (values: LoginValues) =>
  http.post<{ user: AuthUser }>('/auth/login', values).then(({ data }) => data.user);

/** Null for guests. */
export const meRequest = () => http.get<{ user: AuthUser | null }>('/auth/me').then(({ data }) => data.user);

export const logoutRequest = () => http.post('/auth/logout');
