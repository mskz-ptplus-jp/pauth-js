// pauth-js Node.js 基本サンプル
// 電話番号認証を最小限のコードで実装するデモ

import { PauthClient, RateLimitError, ConflictError } from 'pauth-js';

const client = new PauthClient({
  apiKey: process.env.PAUTH_API_KEY || 'test_your-api-key'
  // test_ プレフィックスのキーはサンドボックスモード
  // 約2秒後に自動で PIN=1234 が返ります
});

const phoneNumber = process.argv[2] || '+819012345678';

console.log(`電話番号 ${phoneNumber} の認証を開始します...`);

try {
  const result = await client.verify(phoneNumber, {
    onStep: (step) => {
      const messages = {
        authenticating: '🔐 APIキーを認証中...',
        waiting_for_call: '📞 着信待ち中... (サンドボックス: 2秒後に自動認証)',
        verifying_pin: '✅ PINを照合中...',
      };
      console.log(messages[step]);
    }
  });

  console.log(`\n認証成功!`);
  console.log(`  電話番号: ${result.callerNumber}`);
  console.log(`  PIN: ${result.pin}`);

} catch (err) {
  if (err instanceof RateLimitError) {
    console.error(`レート制限エラー: ${err.retryAfter}秒後にリトライしてください`);
  } else if (err instanceof ConflictError) {
    console.error(`重複エラー: この番号は認証が進行中です`);
  } else {
    console.error('認証エラー:', err);
  }
  process.exit(1);
}
