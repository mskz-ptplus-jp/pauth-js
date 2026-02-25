import { describe, it, expect, vi, beforeEach } from 'vitest';
// import { PauthClient } from '../src/index';  // Phase 2で有効化

describe('PauthClient', () => {
  describe('authenticate()', () => {
    it('should return a token on successful auth', async () => {
      // TODO Phase 2: fetchをモックして token: "test-token" を返す
      // expect(token).toBe('test-token');
    });

    it('should cache token and not re-authenticate', async () => {
      // TODO Phase 2: authenticate()を2回呼び、fetchが1回だけ呼ばれることを確認
    });

    it('should throw AuthenticationError on 401', async () => {
      // TODO Phase 2: fetch 401レスポンスをモック → AuthenticationError をスロー
    });

    it('should throw RateLimitError on 429 with retryAfter', async () => {
      // TODO Phase 2: fetch 429レスポンス + Retry-After: 60 → RateLimitError
    });
  });

  describe('apply()', () => {
    it('should return true on 200 OK', async () => {
      // TODO Phase 2
    });

    it('should return false on 204 No Content', async () => {
      // TODO Phase 2
    });
  });

  describe('verify()', () => {
    it('should complete full auth flow', async () => {
      // TODO Phase 2: authenticate + entry + apply をモック
    });

    it('should call onStep callbacks', async () => {
      // TODO Phase 2: onStep が 'authenticating', 'waiting_for_call', 'verifying_pin' の順に呼ばれる
    });
  });
});
