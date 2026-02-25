import { describe, it, expect } from 'vitest';
// import { readSSEStream } from '../src/sse';

describe('readSSEStream', () => {
  it('should parse SSE event and resolve when pin is received', async () => {
    // TODO Phase 2: ReadableStream を手動構築してモック
    // data: {"expires_in": 590, "callerd_number": "+81...", "pin": "1234"}
    // → { pin: "1234", callerd_number: "+81..." } で resolve
  });

  it('should handle chunked SSE events (split across multiple reads)', async () => {
    // TODO Phase 2: チャンク分割パターン:
    // chunk1: 'data: {"expires'
    // chunk2: '_in": 590, "callerd_number": "...", "pin": "1234"}\n\n'
    // → 正しくパースされること
  });

  it('should continue reading when pin is null', async () => {
    // TODO Phase 2: pin: null のイベントを複数回受信後、pin: "1234" で resolve
  });

  it('should throw TimeoutError when stream ends without pin', async () => {
    // TODO Phase 2
  });

  it('should throw StreamError on HTTP error', async () => {
    // TODO Phase 2: HTTP 500 → StreamError
  });
});
