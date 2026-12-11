'use client';

/**
 * ============================================================================
 * [파일명] src/views/HomePage.tsx
 * [역할] STYLE AI 메인 홈페이지 화면 컴포넌트 (React / Next.js 공용)
 * [설명]
 *   - 상단 사용자 인사말(안녕하세요, 사용자님!)과 서비스 소개 문구를 표시합니다.
 *   - 5개의 핵심 기능 카드(코디, 코디기록, 호불호, 옷장, 프로필)를 그리드로 배치합니다.
 *   - Next.js 전용 API를 직접 쓰지 않고 onNavigate 콜백을 통해 React와 완벽 호환됩니다.
 * ============================================================================
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PageRoute } from '../types/routes';
import {
  CoordiPinMannequinIcon,
  HistoryCalendarIcon,
  PreferenceThumbsIcon,
  WardrobeClosetIcon,
  ProfileSettingsIcon,
} from '../components/CardIllustrations';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  searchQuery: string;
  onClearSearch: () => void;
  userName: string;
}

interface MenuCardItem {
  id: PageRoute;
  title: string;
  description: string;
  ctaLabel: string;
  icon: React.ReactNode;
  keywords: string[];
}

// 홈페이지에서 표시할 5개 주요 기능 카드 목록 (클릭 시 각 페이지로 이동)
const MENU_CARDS: MenuCardItem[] = [
  {
    id: 'coordi',
    title: '코디 (AI 코디 추천)',
    description:
      '지도에서 갈 장소를 선택하고, 내 체형에 맞는 AI 맞춤 코디를 추천받아 보세요.',
    ctaLabel: '코디 추천받기',
    icon: <CoordiPinMannequinIcon />,
    keywords: ['코디', '추천', '장소', '지도', '체형', 'ai'],
  },
  {
    id: 'history',
    title: '코디기록 (내 코디 아카이브)',
    description:
      '지금까지 추천받고 저장했던 나만의 AI 코디와 착장 기록들을 모아봅니다.',
    ctaLabel: '기록 보러가기',
    icon: <HistoryCalendarIcon />,
    keywords: ['코디기록', '기록', '아카이브', '저장', '착장'],
  },
  {
    id: 'preference',
    title: '호불호 (스타일 취향 분석)',
    description:
      '다양한 패션 스타일의 호불호를 선택하고, 내 취향을 분석해 보세요.',
    ctaLabel: '취향 분석하기',
    icon: <PreferenceThumbsIcon />,
    keywords: ['호불호', '취향', '분석', '스타일', '선호'],
  },
  {
    id: 'wardrobe',
    title: '옷장 (나의 옷장 관리)',
    description:
      '내가 가진 옷들을 등록하고, 카테고리별로 깔끔하게 정리해 보세요.',
    ctaLabel: '내 옷장 관리',
    icon: <WardrobeClosetIcon />,
    keywords: ['옷장', '옷', '관리', '카테고리', '등록'],
  },
  {
    id: 'profile',
    title: '프로필 (사용자 정보 설정)',
    description:
      '성별, 키, 몸무게 등 체형 정보와 회원 설정을 수정하고 관리합니다.',
    ctaLabel: '내 정보 관리',
    icon: <ProfileSettingsIcon />,
    keywords: ['프로필', '정보', '설정', '성별', '키', '몸무게', '회원'],
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  searchQuery,
  onClearSearch,
  userName,
}) => {
  // 상단 검색어에 따라 메뉴 카드 필터링
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCards = normalizedQuery
    ? MENU_CARDS.filter(
        (card) =>
          card.title.toLowerCase().includes(normalizedQuery) ||
          card.description.toLowerCase().includes(normalizedQuery) ||
          card.keywords.some((kw) => kw.includes(normalizedQuery))
      )
    : MENU_CARDS;

  return (
    <main className="flex-1 w-full bg-[radial-gradient(ellipse_at_top,_#ffffff_0%,_#f4f7fa_60%,_#edf2f7_100%)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
        {/* 상단 사용자 인사말 영역 (userName 값에 따라 자동 변경) */}
        <section className="text-center max-w-2xl mx-auto mb-11 sm:mb-12">
          <h1 className="text-[28px] sm:text-[36px] font-bold tracking-tight text-slate-900 leading-[1.32] text-balance">
            안녕하세요, {userName}!
            <br />
            오늘의 스타일링을 시작해 보세요.
          </h1>
          <p className="mt-3.5 text-[15px] sm:text-[16px] text-slate-500 leading-relaxed">
            원하시는 메뉴를 선택하여 AI 코디 추천과 옷장 관리를 시작해 보세요.
          </p>
        </section>

        {/* 5개 메뉴 카드 그리드 (검색 결과 없을 시 안내 카드 표시) */}
        {filteredCards.length > 0 ? (
          <section
            aria-label="서비스 메뉴"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredCards.map((card) => (
              <article
                key={card.id}
                className="group bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(30,41,59,0.04)] hover:shadow-[0_10px_28px_rgba(30,41,59,0.08)] hover:border-slate-300/90 transition-all duration-200 p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="mb-5 flex justify-center">{card.icon}</div>
                  <h2 className="text-[17.5px] font-bold text-slate-900 tracking-tight mb-2.5">
                    {card.title}
                  </h2>
                  <p className="text-[13.5px] text-slate-600 leading-[1.6] mb-6">
                    {card.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(card.id)}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#5A7592] hover:bg-[#4B6480] active:bg-[#3F566F] text-white text-[14px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#5A7592]"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </article>
            ))}
          </section>
        ) : (
          <section className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
            <p className="text-[15px] font-medium text-slate-800 mb-2">
              &ldquo;{searchQuery}&rdquo;에 해당하는 메뉴를 찾을 수 없습니다.
            </p>
            <p className="text-sm text-slate-500 mb-5">
              코디, 코디기록, 호불호, 옷장, 프로필 중 하나로 검색해 보세요.
            </p>
            <button
              type="button"
              onClick={onClearSearch}
              className="px-4 py-2 rounded-lg bg-[#5A7592] hover:bg-[#4B6480] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              전체 메뉴 보기
            </button>
          </section>
        )}
      </div>
    </main>
  );
};
