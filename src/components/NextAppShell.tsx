'use client';

/**
 * ============================================================================
 * [파일명] src/components/NextAppShell.tsx
 * [역할] Next.js App Router 환경과 공용 React 뷰 컴포넌트를 연결하는 셸 컴포넌트
 * [설명]
 *   - Next.js의 각 라우트(/, /coordi, /history, /preference, /wardrobe, /profile, /auth)와
 *     즉시 전환 가능한 클라이언트 라우팅을 함께 연결해 버튼 클릭 시 끊김 없이 페이지가 열립니다.
 *   - 상단 Navbar와 각 페이지가 검색어(searchQuery), 사용자 이름(userName),
 *     페이지 이동 함수(navigate)를 공유할 수 있도록 Context를 제공합니다.
 * ============================================================================
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { NAV_ITEMS, PageRoute, ROUTE_BY_PATH } from '../types/routes';
import { HomePage } from '../views/HomePage';
import { CoordiPage } from '../views/CoordiPage';
import { CoordiHistoryPage } from '../views/CoordiHistoryPage';
import { PreferencePage } from '../views/PreferencePage';
import { WardrobePage } from '../views/WardrobePage';
import { ProfilePage } from '../views/ProfilePage';
import { AuthPage } from '../views/AuthPage';

interface AppContextValue {
  currentRoute: PageRoute;
  navigate: (route: PageRoute) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  clearSearch: () => void;
  userName: string;
}

const NextAppContext = createContext<AppContextValue | null>(null);

export function useNextApp(): AppContextValue {
  const ctx = useContext(NextAppContext);
  if (!ctx) {
    throw new Error('useNextApp must be used within NextAppShell');
  }
  return ctx;
}

function getPathFromRoute(route: PageRoute): string {
  if (route === 'auth') return '/auth';
  const navItem = NAV_ITEMS.find((item) => item.id === route);
  return navItem?.path ?? '/';
}

export const NextAppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() || '/';
  const initialRoute = ROUTE_BY_PATH[pathname] ?? 'home';

  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialRoute);
  const [searchQuery, setSearchQuery] = useState('');

  // 기본 사용자 1명('사용자' -> 화면 표시 '사용자님')
  const rawUserName = '사용자';
  const displayUserName = rawUserName.endsWith('님') ? rawUserName : `${rawUserName}님`;

  // URL 직접 이동 시 현재 경로 동기화
  useEffect(() => {
    setCurrentRoute(ROUTE_BY_PATH[pathname] ?? 'home');
  }, [pathname]);

  // 브라우저 뒤로가기/앞으로가기 대응
  useEffect(() => {
    const handlePopState = () => {
      const nextPath = window.location.pathname;
      setCurrentRoute(ROUTE_BY_PATH[nextPath] ?? 'home');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 버튼/메뉴 클릭 시 즉시 페이지 전환 + 브라우저 주소창 URL 반영
  const navigate = useCallback((route: PageRoute) => {
    setCurrentRoute(route);
    const targetPath = getPathFromRoute(route);
    if (typeof window !== 'undefined') {
      try {
        if (window.location.pathname !== targetPath) {
          window.history.pushState(window.history.state, '', targetPath);
        }
      } catch {
        // iframe 보안 정책 등으로 history API가 제한된 경우 화면 전환만 유지
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const renderActivePage = () => {
    // 현재 선택된 경로(currentRoute)에 맞는 화면을 즉시 표시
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
            onClearSearch={clearSearch}
            userName={displayUserName}
          />
        );
    }
  };

  return (
    <NextAppContext.Provider
      value={{
        currentRoute,
        navigate,
        searchQuery,
        setSearchQuery,
        clearSearch,
        userName: displayUserName,
      }}
    >
      <div className="min-h-screen flex flex-col bg-[#f4f7fa] text-slate-900">
        <Navbar
          currentRoute={currentRoute}
          onNavigate={navigate}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          userName={displayUserName}
        />
        {renderActivePage()}
      </div>
    </NextAppContext.Provider>
  );
};
