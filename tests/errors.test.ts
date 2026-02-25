import { describe, it, expect } from 'vitest';
import {
  PauthError, AuthenticationError, ConflictError,
  RateLimitError, StreamError, TimeoutError, PauthAPIError
} from '../src/errors';

describe('Error classes', () => {
  it('should have correct name and be instanceof PauthError', () => {
    expect(new AuthenticationError()).toBeInstanceOf(PauthError);
    expect(new ConflictError('+81xxx')).toBeInstanceOf(PauthError);
    expect(new RateLimitError(60)).toBeInstanceOf(PauthError);
    expect(new StreamError('test')).toBeInstanceOf(PauthError);
    expect(new TimeoutError()).toBeInstanceOf(PauthError);
    expect(new PauthAPIError(500, 'internal')).toBeInstanceOf(PauthError);
  });

  it('RateLimitError should have retryAfter', () => {
    const err = new RateLimitError(90);
    expect(err.retryAfter).toBe(90);
  });

  it('PauthAPIError should have status', () => {
    const err = new PauthAPIError(404, 'Not Found');
    expect(err.status).toBe(404);
  });
});
