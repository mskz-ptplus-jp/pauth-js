# Next.js Form Example

pauth-js を使った Next.js (App Router) での電話番号認証フォームのサンプル。

## セットアップ

```bash
cd examples/nextjs-form
npm install
cp .env.local.example .env.local
# .env.local に PAUTH_API_KEY=test_your-api-key を設定
npm run dev
```

http://localhost:3000 にアクセスして電話番号を入力してください。
サンドボックスモードでは約2秒後に自動でPINが表示されます。
