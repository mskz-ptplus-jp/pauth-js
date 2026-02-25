import { readSSEStream } from './sse';
import {
  AuthenticationError, ConflictError, RateLimitError, PauthAPIError
} from './errors';
import type {
  PauthClientOptions, AuthResponse, VerifyResult, VerifyOptions
} from './types';

export class PauthClient {
  private apiKey: string;
  private baseUrl: string;
  private token: string | null = null;
  private tokenExpiresAt: number = 0;

  constructor(options: PauthClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl ?? 'https://pauth.me';
  }

  /**
   * APIキーでトークンを取得（内部キャッシュあり）
   */
  async authenticate(): Promise<string> {
    // キャッシュが有効なら再利用（30秒マージン）
    if (this.token && Date.now() < this.tokenExpiresAt - 30_000) {
      return this.token;
    }

    const response = await fetch(`${this.baseUrl}/api/v1/auth`, {
      headers: { 'api-key': this.apiKey },
    });

    await this.handleErrors(response);

    const data = (await response.json()) as AuthResponse;
    this.token = data.token;
    this.tokenExpiresAt = Date.now() + 600_000; // 600秒
    return this.token;
  }

  /**
   * SSEストリームで PIN を待ち受ける
   * @param callerNumber 電話番号（国際形式: +819012345678）
   * @param signal AbortSignal for cancellation
   */
  async entry(callerNumber: string, signal?: AbortSignal) {
    const token = await this.authenticate();
    // 公開メソッドは callerNumber（正しいスペル）、API送信時は callerd_number（APIのtypo）
    const encodedNumber = encodeURIComponent(callerNumber);
    const url = `${this.baseUrl}/api/v1/entry/${encodedNumber}`;
    return readSSEStream(url, token, signal);
  }

  /**
   * PIN照合
   * @returns true: 認証成功, false: PIN不一致
   */
  async apply(callerNumber: string, pin: string): Promise<boolean> {
    const token = await this.authenticate();
    const params = new URLSearchParams({
      callerd_number: callerNumber,
      pin,
    });
    const response = await fetch(
      `${this.baseUrl}/api/v1/apply?${params}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.status === 200) return true;
    if (response.status === 204) return false;

    await this.handleErrors(response);
    return false;
  }

  /**
   * 電話番号認証の一括実行（authenticate + entry + apply）
   * サンドボックス（test_ キー）では約2秒後に PIN=1234 が返る
   */
  async verify(callerNumber: string, options?: VerifyOptions): Promise<VerifyResult> {
    options?.onStep?.('authenticating');
    await this.authenticate();

    options?.onStep?.('waiting_for_call');
    const entryResult = await this.entry(callerNumber, options?.signal);

    if (!entryResult.pin) {
      throw new Error('PIN not received from SSE stream');
    }

    options?.onStep?.('verifying_pin');
    await this.apply(callerNumber, entryResult.pin);

    return {
      callerNumber,
      pin: entryResult.pin,
    };
  }

  private async handleErrors(response: Response): Promise<void> {
    if (response.ok) return;

    switch (response.status) {
      case 401:
        // トークンをクリアして次回再取得
        this.token = null;
        this.tokenExpiresAt = 0;
        throw new AuthenticationError();
      case 409:
        throw new ConflictError('unknown');
      case 429: {
        const retryAfter = parseInt(response.headers.get('Retry-After') ?? '60', 10);
        throw new RateLimitError(retryAfter);
      }
      default: {
        let message = response.statusText;
        try {
          const body = await response.json() as { message?: string };
          if (body.message) message = body.message;
        } catch { /* ignore */ }
        throw new PauthAPIError(response.status, message);
      }
    }
  }
}
