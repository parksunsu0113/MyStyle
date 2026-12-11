'use client';

/**
 * ============================================================================
 * [파일명] src/app/auth/page.tsx
 * [역할] Next.js 로그인 / 회원가입 페이지 라우트 ('/auth')
 * ============================================================================
 */

import { AuthPage } from '../../views/AuthPage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <AuthPage onNavigate={navigate} />;
}
