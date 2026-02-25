export { PauthClient } from './client';
export type {
  PauthClientOptions,
  AuthResponse,
  EntryEvent,
  VerifyResult,
  VerifyOptions,
} from './types';
export {
  PauthError,
  AuthenticationError,
  ConflictError,
  RateLimitError,
  StreamError,
  TimeoutError,
  PauthAPIError,
} from './errors';
