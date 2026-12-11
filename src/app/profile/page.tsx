'use client';

/**
 * ============================================================================
 * [파일명] src/app/profile/page.tsx
 * [역할] Next.js 프로필 페이지 라우트 ('/profile')
 * ============================================================================
 */

import { ProfilePage } from '../../views/ProfilePage';
import { useNextApp } from '../../components/NextAppShell';

export default function Page() {
  const { navigate } = useNextApp();
  return <ProfilePage onNavigate={navigate} />;
}
