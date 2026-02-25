import { StreamError, TimeoutError } from './errors';
import type { EntryEvent } from './types';

/**
 * SSEストリームを読み取り、PIN受信で resolve する Promise を返す
 * @param url SSEエンドポイントURL
 * @param token Bearer token
 * @param signal AbortSignal for cancellation
 */
export async function readSSEStream(
  url: string,
  token: string,
  signal?: AbortSignal
): Promise<EntryEvent> {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'text/event-stream',
    },
    signal,
  });

  if (!response.ok) {
    throw new StreamError(`HTTP ${response.status}`);
  }

  if (!response.body) {
    throw new StreamError('Response body is null');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // \n\n をイベント区切りとしてパース
      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';  // 最後の不完全なチャンクをバッファに戻す

      for (const event of events) {
        const line = event.trim();
        if (!line.startsWith('data:')) continue;

        const dataStr = line.slice('data:'.length).trim();
        if (!dataStr || dataStr === '{}') continue;

        try {
          const data = JSON.parse(dataStr) as EntryEvent;
          if (data.pin !== null && data.pin !== undefined) {
            // PIN受信 → ストリーム終了
            reader.cancel();
            return data;
          }
        } catch {
          // パースエラーは無視（不完全なチャンクの残留の可能性）
        }
      }
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;  // キャンセルはそのままスロー
    }
    throw new StreamError(err instanceof Error ? err.message : 'Unknown error');
  } finally {
    reader.releaseLock();
  }

  throw new TimeoutError();
}
