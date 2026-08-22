import { api } from './api';
import type { RegisterPayload, RegisterResponse } from '@/types';

/**
 * Login posts directly to /panel/login as a native form submission in the
 * original page (not fetch/JSON) so the server can set session cookies and
 * redirect. We preserve that behavior — see LoginForm's native <form>.
 */
export const LOGIN_ACTION_URL = '/panel/login';

export const authService = {
  register: (payload: RegisterPayload) => api.post<RegisterResponse>('/register', payload),
};
