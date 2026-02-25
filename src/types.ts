export interface PauthClientOptions {
  apiKey: string;
  baseUrl?: string;  // デフォルト: 'https://pauth.me'
}

export interface AuthResponse {
  token: string;
}

export interface EntryEvent {
  expires_in: number;
  callerd_number: string;
  pin: string | null;
}

export interface VerifyResult {
  callerNumber: string;
  pin: string;
}

export interface VerifyOptions {
  onStep?: (step: 'authenticating' | 'waiting_for_call' | 'verifying_pin') => void;
  signal?: AbortSignal;
}
