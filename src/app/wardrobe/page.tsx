'use client';

/**
 * ============================================================================
 * [파일명] src/app/wardrobe/page.tsx
 * [역할] Next.js 옷장 페이지 라우트 ('/wardrobe')
 * ============================================================================
 */

import { WardrobePage } from '../../views/WardrobePage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <WardrobePage onNavigate={navigate} />;
}
