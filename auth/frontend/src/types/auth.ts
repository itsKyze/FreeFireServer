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
