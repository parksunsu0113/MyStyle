'use client';

/**
 * ============================================================================
 * [파일명] src/app/coordi/page.tsx
 * [역할] Next.js 코디 페이지 라우트 ('/coordi')
 * ============================================================================
 */

import { CoordiPage } from '../../views/CoordiPage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <CoordiPage onNavigate={navigate} />;
}
