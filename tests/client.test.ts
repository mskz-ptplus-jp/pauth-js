import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PauthClient } from '../src/client';
import {
  AuthenticationError, RateLimitError, ConflictError
} from '../src/errors';

// fetchをモック
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function mockAuthSuccess() {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({ token: 'test-token-123' }),
    headers: new Headers(),
  });
}

function mockApplySuccess() {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({}),
    headers: new Headers(),
  });
}

describe('PauthClient', () => {
  let client: PauthClient;

  beforeEach(() => {
    client = new PauthClient({ apiKey: 'test_demo' });
    mockFetch.mockReset();
  });

  describe('authenticate()', () => {
    it('should return a token on success', async () => {
      mockAuthSuccess();
      const token = await client.authenticate();
      expect(token).toBe('test-token-123');
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/auth'),
        expect.objectContaining({
          headers: expect.objectContaining({ 'api-key': 'test_demo' })
        })
      );
    });

    it('should cache token and not re-authenticate within TTL', async () => {
      mockAuthSuccess();
      await client.authenticate();
      await client.authenticate(); // 2回目
      expect(mockFetch).toHaveBeenCalledTimes(1); // 1回だけ
    });

    it('should throw AuthenticationError on 401', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({}),
        headers: new Headers(),
      });
      await expect(client.authenticate()).rejects.toThrow(AuthenticationError);
    });

    it('should throw RateLimitError on 429 with retryAfter', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests',
        json: async () => ({}),
        headers: new Headers({ 'Retry-After': '60' }),
      });
      const err = await client.authenticate().catch(e => e);
      expect(err).toBeInstanceOf(RateLimitError);
      expect((err as RateLimitError).retryAfter).toBe(60);
    });
  });

  describe('apply()', () => {
    it('should return true on 200 OK', async () => {
      mockAuthSuccess();
      mockApplySuccess();
      const result = await client.apply('+819012345678', '1234');
      expect(result).toBe(true);
    });

    it('should return false on 204 No Content', async () => {
      mockAuthSuccess();
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers(),
      });
      const result = await client.apply('+819012345678', '9999');
      expect(result).toBe(false);
    });
  });
});
