import { api } from './api';
import type { KeysSessionResponse, KeysVerifyResponse } from '@/types';

export const keysService = {
  getSession: () => api.get<KeysSessionResponse>('/keys/session'),
  verify: () => api.post<KeysVerifyResponse>('/keys/verify'),
  markComplete: () => api.post<unknown>('/keys/mark-complete'),
};
