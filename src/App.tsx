'use client';

/**
 * ============================================================================
 * [파일명] src/App.tsx
 * [역할] 일반 React(SPA) 환경에서도 그대로 실행할 수 있는 호환용 루트 컴포넌트
 * [설명]
 *   - Next.js 환경에서는 src/app/layout.tsx 및 src/app/page.tsx가 진입점 역할을 하며,
 *   - 일반 React(Vite/CRA) 환경에서 사용할 경우 이 App 컴포넌트를 그대로 마운트하면
 *     동일한 화면과 페이지 이동 기능을 사용할 수 있습니다.
 * ============================================================================
 */

import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './views/HomePage';
import { CoordiPage } from './views/CoordiPage';
import { CoordiHistoryPage } from './views/CoordiHistoryPage';
import { PreferencePage } from './views/PreferencePage';
import { WardrobePage } from './views/WardrobePage';
import { ProfilePage } from './views/ProfilePage';
import { AuthPage } from './views/AuthPage';
import { NAV_ITEMS, PageRoute, ROUTE_BY_PATH } from './types/routes';

// SSR/브라우저 환경 모두에서 안전하게 초기 페이지 경로 반환
function getInitialRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname;
  return ROUTE_BY_PATH[path] ?? 'home';
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<PageRoute>('home');
  const [searchQuery, setSearchQuery] = useState('');

  // 현재 사용자 이름 상태 (기본값 1명: '사용자')
  const [userName] = useState<string>('사용자');
  const displayUserName = userName.endsWith('님') ? userName : `${userName}님`;

  useEffect(() => {
    setCurrentRoute(getInitialRoute());
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((route: PageRoute) => {
    setCurrentRoute(route);
    const navItem = NAV_ITEMS.find((item) => item.id === route);
    const nextPath = route === 'auth' ? '/auth' : navItem?.path;
    if (typeof window !== 'undefined' && nextPath && window.location.pathname !== nextPath) {
      window.history.pushState({ route }, '', nextPath);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case 'coordi':
        return <CoordiPage onNavigate={navigate} />;
      case 'history':
        return <CoordiHistoryPage onNavigate={navigate} />;
      case 'preference':
        return <PreferencePage onNavigate={navigate} />;
      case 'wardrobe':
        return <WardrobePage onNavigate={navigate} />;
      case 'profile':
        return <ProfilePage onNavigate={navigate} />;
      case 'auth':
        return <AuthPage onNavigate={navigate} />;
      case 'home':
      default:
        return (
          <HomePage
            onNavigate={navigate}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            userName={displayUserName}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fa] text-slate-900">
      <Navbar
        currentRoute={currentRoute}
        onNavigate={navigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        userName={displayUserName}
      />
      {renderCurrentPage()}
    </div>
  );
}
