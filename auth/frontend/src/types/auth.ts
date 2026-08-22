export interface UserProfile {
  uid: number | string;
  nickname: string;
  email?: string;
  token?: string;
  role?: number;
  level?: number;
  gems?: number;
  gold?: number;
}

export type AuthSessionState = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  key: string;
}

export interface RegisterResponse {
  error?: string;
}

export interface OAuthPairData {
  pairId?: string;
}
