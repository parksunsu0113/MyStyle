'use client';

/**
 * 상단 내비게이션 바 (이가흔 Navbar 이식)
 * - 왼쪽: STYLE AI 로고 + 메뉴 6개 (next/link)
 * - 오른쪽: 메뉴 검색, 사용자 메뉴(로그인 / 로그아웃)
 */

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, User, Menu, X } from 'lucide-react';
import { ROUTES, findRouteByQuery } from '@/lib/routes';
import { BrandHangerIcon } from './CardIllustrations';

interface NavbarProps {
  /** 로그인한 사용자 이메일. 비로그인이면 null */
  userEmail: string | null;
  /** 로그아웃 서버 액션 (로그인 연결 전에는 없음) */
  signOutAction?: () => Promise<void>;
}

function isActive(pathname: string, path: string) {
  return path === '/' ? pathname === '/' : pathname.startsWith(path);
}

export function Navbar({ userEmail, signOutAction }: NavbarProps) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = findRouteByQuery(query);
    if (match) {
      router.push(match.path);
      setQuery('');
      setMobileMenuOpen(false);
    }
  };

  const userLabel = userEmail ? userEmail.split('@')[0] + '님' : '로그인';

  const searchInput = (className: string) => (
    <form onSubmit={handleSearchSubmit} className={`relative ${className}`}>
      <Search
        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="메뉴 검색"
        aria-label="메뉴 검색"
        className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#5B7591] focus:ring-2 focus:ring-[#5B7591]/15 transition-colors"
      />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8 lg:gap-10 min-w-0">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591]"
            aria-label="STYLE AI 홈으로 이동"
          >
            <BrandHangerIcon className="w-7 h-6" />
            <span className="text-[17px] font-bold tracking-tight text-slate-900">
              STYLE <span className="text-[#5B7591] font-semibold">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 lg:gap-7" aria-label="주요 메뉴">
            {ROUTES.map((item) => {
              const active = isActive(pathname, item.path);
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-16 flex items-center text-[14.5px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591] ${
                    active ? 'font-semibold text-slate-900' : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#5B7591] rounded-t-full"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {searchInput('hidden sm:block w-40 lg:w-52')}

          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7591]"
              aria-label={`${userLabel} 메뉴 열기`}
              aria-expanded={userMenuOpen}
            >
              <span className="w-8 h-8 rounded-full bg-[#DCE6F1] border border-slate-200 flex items-center justify-center text-[#4B5F75]">
                <User className="w-4 h-4" />
              </span>
              <span className="hidden sm:inline text-sm font-medium text-slate-800">{userLabel}</span>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 px-1.5 z-50 space-y-0.5">
                {userEmail ? (
                  <>
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="block w-full px-3 py-2 rounded-lg text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      프로필 설정
                    </Link>
                    {signOutAction && (
                      <form action={signOutAction}>
                        <button
                          type="submit"
                          className="w-full px-3 py-2 rounded-lg text-left text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          로그아웃
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <Link
                    href="/auth"
                    onClick={() => setUserMenuOpen(false)}
                    className="block w-full px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    로그인 / 회원가입
                  </Link>
                )}
              </div>
            )}
          </div>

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

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2">
          {searchInput('sm:hidden mb-2')}
          <div className="grid grid-cols-3 gap-2">
            {ROUTES.map((item) => (
              <Link
                key={item.id}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm text-center whitespace-nowrap transition-colors ${
                  isActive(pathname, item.path)
                    ? 'bg-[#5B7591] text-white font-semibold'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
