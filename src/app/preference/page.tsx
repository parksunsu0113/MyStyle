'use client';

/**
 * ============================================================================
 * [파일명] src/app/preference/page.tsx
 * [역할] Next.js 호불호 페이지 라우트 ('/preference')
 * ============================================================================
 */

import { PreferencePage } from '../../views/PreferencePage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <PreferencePage onNavigate={navigate} />;
}
