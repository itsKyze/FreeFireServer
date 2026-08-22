export type KeyFlowState = 'unauthenticated' | 'pending' | 'verified';

export interface DiscordUser {
  username?: string;
  name?: string;
  avatar?: string;
}

export interface KeysSessionResponse {
  authenticated: boolean;
  user?: DiscordUser;
  key?: string;
  blogUrl?: string;
  routeCompleted?: boolean;
}

export interface KeysVerifyResponse {
  key?: string;
  user?: DiscordUser;
  reason?: 'too_fast';
  remaining?: number;
  message?: string;
}
