export class PauthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PauthError';
  }
}

export class AuthenticationError extends PauthError {
  constructor() {
    super('Authentication failed: invalid or expired API key / token');
    this.name = 'AuthenticationError';
  }
}

export class ConflictError extends PauthError {
  constructor(callerNumber: string) {
    super(`Authentication already in progress for ${callerNumber}`);
    this.name = 'ConflictError';
  }
}

export class RateLimitError extends PauthError {
  retryAfter: number;
  constructor(retryAfter: number) {
    super(`Rate limit exceeded. Retry after ${retryAfter} seconds`);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class StreamError extends PauthError {
  constructor(message: string) {
    super(`SSE stream error: ${message}`);
    this.name = 'StreamError';
  }
}

export class TimeoutError extends PauthError {
  constructor() {
    super('SSE stream timed out waiting for PIN');
    this.name = 'TimeoutError';
  }
}

export class PauthAPIError extends PauthError {
  status: number;
  constructor(status: number, message: string) {
    super(`API error ${status}: ${message}`);
    this.name = 'PauthAPIError';
    this.status = status;
  }
}
