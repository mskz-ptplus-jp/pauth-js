import { describe, it, expect, vi } from 'vitest';
import { readSSEStream } from '../src/sse';
import { StreamError, TimeoutError } from '../src/errors';

function makeSSEStream(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let i = 0;
  return new ReadableStream({
    pull(controller) {
      if (i < chunks.length) {
        controller.enqueue(encoder.encode(chunks[i++]));
      } else {
        controller.close();
      }
    }
  });
}

const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('readSSEStream', () => {
  it('should resolve with pin when received', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: makeSSEStream([
        'data: {"expires_in": 590, "callerd_number": "+819012345678", "pin": "1234"}\n\n'
      ]),
      headers: new Headers(),
    });
    const result = await readSSEStream(
      'https://pauth.me/api/v1/entry/+819012345678',
      'test-token'
    );
    expect(result.pin).toBe('1234');
  });

  it('should handle chunked SSE (split across multiple reads)', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: makeSSEStream([
        'data: {"expires_in": 590, "callerd_number": "+819012345678",',
        ' "pin": "1234"}\n\n'
      ]),
      headers: new Headers(),
    });
    const result = await readSSEStream(
      'https://pauth.me/api/v1/entry/+819012345678',
      'test-token'
    );
    expect(result.pin).toBe('1234');
  });

  it('should continue when pin is null, resolve on next non-null pin', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: makeSSEStream([
        'data: {"expires_in": 590, "callerd_number": "+819012345678", "pin": null}\n\n',
        'data: {"expires_in": 580, "callerd_number": "+819012345678", "pin": "5678"}\n\n',
      ]),
      headers: new Headers(),
    });
    const result = await readSSEStream(
      'https://pauth.me/api/v1/entry/+819012345678',
      'test-token'
    );
    expect(result.pin).toBe('5678');
  });

  it('should throw TimeoutError when stream ends without pin', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      body: makeSSEStream([
        'data: {"expires_in": 590, "callerd_number": "+819012345678", "pin": null}\n\n',
      ]),
      headers: new Headers(),
    });
    await expect(
      readSSEStream('https://pauth.me/api/v1/entry/+819012345678', 'test-token')
    ).rejects.toThrow(TimeoutError);
  });

  it('should throw StreamError on HTTP error', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      headers: new Headers(),
    });
    await expect(
      readSSEStream('https://pauth.me/api/v1/entry/+819012345678', 'test-token')
    ).rejects.toThrow(StreamError);
  });
});
