// バックエンドAPIルート - APIキーをサーバーサイドで安全に使用
import { NextRequest, NextResponse } from 'next/server';
import { PauthClient, RateLimitError, ConflictError, TimeoutError } from 'pauth-js';

// クライアントはモジュールレベルでキャッシュ（トークンキャッシュを活用）
const client = new PauthClient({
  apiKey: process.env.PAUTH_API_KEY || 'test_your-api-key'
});

export async function POST(req: NextRequest) {
  const body = await req.json() as { phoneNumber: string };
  const { phoneNumber } = body;

  if (!phoneNumber) {
    return NextResponse.json(
      { error: '電話番号を入力してください' },
      { status: 400 }
    );
  }

  try {
    const result = await client.verify(phoneNumber);
    return NextResponse.json({
      success: true,
      pin: result.pin,
      callerNumber: result.callerNumber
    });
  } catch (err) {
    if (err instanceof RateLimitError) {
      return NextResponse.json(
        { error: 'しばらく経ってから再試行してください', retryAfter: err.retryAfter },
        { status: 429 }
      );
    }
    if (err instanceof ConflictError) {
      return NextResponse.json(
        { error: 'この番号では認証が既に進行中です' },
        { status: 409 }
      );
    }
    if (err instanceof TimeoutError) {
      return NextResponse.json(
        { error: '認証タイムアウト。再試行してください' },
        { status: 408 }
      );
    }
    return NextResponse.json({ error: '認証に失敗しました' }, { status: 500 });
  }
}
