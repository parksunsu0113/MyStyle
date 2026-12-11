'use client';

/**
 * ============================================================================
 * [파일명] src/app/page.tsx
 * [역할] Next.js 메인 홈페이지 라우트 ('/')
 * [설명] React 호환 공용 컴포넌트인 HomePage를 렌더링합니다.
 * ============================================================================
 */

import { HomePage } from '../views/HomePage';
import { useNextApp } from '../components/NextAppShell';

export default function Page() {
  const { navigate, searchQuery, clearSearch, userName } = useNextApp();

  return (
    <HomePage
      onNavigate={navigate}
      searchQuery={searchQuery}
      onClearSearch={clearSearch}
      userName={userName}
    />
  );
}
