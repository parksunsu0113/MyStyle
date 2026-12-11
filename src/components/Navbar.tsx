'use client';

/**
 * ============================================================================
 * [파일명] src/components/Navbar.tsx
 * [역할] 모든 페이지 상단에 공통으로 표시되는 내비게이션 바(헤더) 컴포넌트
 * [설명]
 *   - Next.js(Client Component)와 일반 React 프로젝트 모두에서 호환되도록
 *     프레임워크 전용 라우터 대신 props(onNavigate) 기반으로 동작합니다.
 *   - 좌측: STYLE AI 로고 및 6개 메인 메뉴(홈, 코디, 코디기록, 호불호, 옷장, 프로필)
 *   - 우측: 메뉴 검색창, 알림 팝오버, 사용자 드롭다운(로그인/회원가입, 프로필 이동)
 * ============================================================================
 */

import React, { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, Menu, X } from 'lucide-react';
import { NAV_ITEMS, PageRoute } from '../types/routes';
import { BrandHangerIcon } from './CardIllustrations';

// 상단 내비게이션 바 전달 데이터 타입
interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  userName: string;
}

interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
  target: PageRoute;
}

// 기본 알림 목록 (추후 서버 알림 API로 교체 가능)
const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: '오늘 날씨에 맞는 데일리 코디 추천이 준비되었습니다.',
    time: '방금 전',
    read: false,
    target: 'coordi',
  },
  {
    id: 'n2',
    title: '저장한 코디 기록 3건이 아카이브에 정리되었습니다.',
    time: '2시간 전',
    read: false,
    target: 'history',
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
  userName,
}) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // 알림/사용자 팝오버 바깥 영역 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 알림 항목 클릭 시 읽음 처리 후 해당 페이지로 이동
  const handleNotificationClick = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setNotificationsOpen(false);
    onNavigate(item.target);
  };

  // 모든 알림 읽음 처리
  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // 검색창 엔터 입력 시 일치하는 메뉴 페이지로 이동
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const matchedNav = NAV_ITEMS.find(
      (item) =>
        item.label.includes(trimmed) ||
        item.fullTitle.toLowerCase().includes(trimmed.toLowerCase())
    );
    if (matchedNav) {
      onNavigate(matchedNav.id);
    } else if (currentRoute !== 'home') {
      onNavigate('home');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* 좌측 영역: 브랜드 로고 + 6개 메뉴 링크 */}
        <div className="flex items-center gap-8 lg:gap-10 min-w-0">
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591] rounded-md px-1 py-1"
            aria-label="STYLE AI 홈으로 이동"
          >
            <BrandHangerIcon className="w-7 h-6" />
            <span className="text-[17px] font-bold tracking-tight text-slate-900">
              STYLE <span className="text-[#5B7591] font-semibold">AI</span>
            </span>
          </button>

          <nav
            className="hidden md:flex items-center gap-6 lg:gap-7"
            aria-label="주요 메뉴"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentRoute === item.id ||
                (item.id === 'profile' && currentRoute === 'auth');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative h-16 flex items-center text-[14.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591] ${
                    isActive
                      ? 'font-semibold text-slate-900'
                      : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#5B7591] rounded-t-full"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Zone 2: Search, Notifications, User Profile */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <form onSubmit={handleSearchSubmit} className="relative hidden sm:block">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentRoute !== 'home' && e.target.value.trim().length > 0) {
                  onNavigate('home');
                }
              }}
              placeholder="메뉴 검색"
              aria-label="메뉴 검색"
              className="w-40 lg:w-52 pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B7591] focus:ring-2 focus:ring-[#5B7591]/15 transition-colors duration-150"
            />
          </form>

          {/* Notification Bell */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className="relative p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591]"
              aria-label="알림 보기"
              aria-expanded={notificationsOpen}
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="sr-only">읽지 않은 알림 {unreadCount}건</span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">알림</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-xs font-medium text-[#5B7591] hover:text-[#445C75] cursor-pointer"
                    >
                      모두 읽음
                    </button>
                  )}
                </div>
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                        item.read ? 'opacity-65' : ''
                      }`}
                    >
                      <p className="text-[13px] text-slate-800 leading-snug">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        {item.time}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 사용자 프로필 버튼 (클릭 시 로그인/회원가입 및 프로필 이동 메뉴 표시) */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((prev) => !prev);
                setNotificationsOpen(false);
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591]"
              aria-label={`${userName} 메뉴 열기`}
              aria-expanded={userMenuOpen}
            >
              <span className="w-8 h-8 rounded-full bg-[#DCE6F1] border border-slate-200 flex items-center justify-center text-[#4B5F75]">
                <User className="w-4 h-4" />
              </span>
              <span className="hidden sm:inline text-sm font-medium text-slate-800">
                {userName}
              </span>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 px-1.5 z-50 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('auth');
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  로그인 / 회원가입
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('profile');
                    setUserMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg text-left text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  프로필 설정
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2">
          <form onSubmit={handleSearchSubmit} className="relative sm:hidden mb-2">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (currentRoute !== 'home' && e.target.value.trim().length > 0) {
                  onNavigate('home');
                }
              }}
              placeholder="메뉴 검색"
              aria-label="메뉴 검색"
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:bg-white focus:border-[#5B7591]"
            />
          </form>
          <div className="grid grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentRoute === item.id ||
                (item.id === 'profile' && currentRoute === 'auth');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm text-center whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#5B7591] text-white font-semibold'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
