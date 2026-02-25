// クライアントサイドの認証フォーム
'use client';

import { useState } from 'react';

interface VerifyResponse {
  success?: boolean;
  pin?: string;
  callerNumber?: string;
  error?: string;
  retryAfter?: number;
}

export default function Home() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<VerifyResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setResult(null);

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber }),
      });
      const data = await res.json() as VerifyResponse;

      if (res.ok) {
        setStatus('success');
        setResult(data);
      } else {
        setStatus('error');
        setResult(data);
      }
    } catch {
      setStatus('error');
      setResult({ error: 'ネットワークエラーが発生しました' });
    }
  }

  return (
    <main style={{ maxWidth: 400, margin: '100px auto', padding: '0 20px' }}>
      <h1>着信認証デモ (pauth-js)</h1>
      <p>電話番号を入力して「認証する」をクリック。<br/>
      サンドボックスモードでは約2秒後にPINが表示されます。</p>

      <form onSubmit={handleSubmit}>
        <input
          type="tel"
          value={phoneNumber}
          onChange={e => setPhoneNumber(e.target.value)}
          placeholder="+819012345678"
          style={{ width: '100%', padding: 8, marginBottom: 8 }}
          disabled={status === 'loading'}
        />
        <button
          type="submit"
          disabled={status === 'loading' || !phoneNumber}
          style={{ width: '100%', padding: 10 }}
        >
          {status === 'loading' ? '認証中...' : '認証する'}
        </button>
      </form>

      {status === 'success' && result && (
        <div style={{ marginTop: 16, padding: 12, background: '#d4edda', borderRadius: 4 }}>
          <strong>認証成功！</strong><br/>
          PIN: {result.pin}<br/>
          電話番号: {result.callerNumber}
        </div>
      )}

      {status === 'error' && result && (
        <div style={{ marginTop: 16, padding: 12, background: '#f8d7da', borderRadius: 4 }}>
          <strong>エラー：</strong> {result.error}
        </div>
      )}
    </main>
  );
}
