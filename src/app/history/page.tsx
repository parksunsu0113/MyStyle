'use client';

/**
 * ============================================================================
 * [파일명] src/app/history/page.tsx
 * [역할] Next.js 코디기록 페이지 라우트 ('/history')
 * ============================================================================
 */

import { CoordiHistoryPage } from '../../views/CoordiHistoryPage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <CoordiHistoryPage onNavigate={navigate} />;
}
