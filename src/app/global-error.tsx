'use client';

/** 최상위 레이아웃(상단 메뉴 등)에서 난 오류 — 전역 스타일이 없으므로 인라인 스타일로 그린다 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f8fafc', color: '#0f172a' }}>
        <title>STYLE AI — 오류</title>
        <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
          <h1 style={{ fontSize: 20, margin: 0 }}>잠시 문제가 생겼어요</h1>
          <p style={{ fontSize: 14, color: '#475569', margin: 0 }}>일시적인 오류일 수 있어요. 다시 시도하거나 잠시 후 들어와 주세요.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ border: 0, borderRadius: 8, background: '#5B7591', color: '#fff', padding: '8px 16px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
          >
            다시 시도
          </button>
        </main>
      </body>
    </html>
  );
}
