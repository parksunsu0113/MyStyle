/**
 * 홈 화면 (이가흔 HomePage 이식) — 인사말 + 기능 카드 5개
 */

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  CoordiPinMannequinIcon,
  HistoryCalendarIcon,
  PreferenceThumbsIcon,
  WardrobeClosetIcon,
  ProfileSettingsIcon,
} from './CardIllustrations';

const MENU_CARDS = [
  {
    href: '/coordi',
    title: '코디 (AI 코디 추천)',
    description: '지도에서 갈 장소를 선택하고, 내 체형에 맞는 AI 맞춤 코디를 추천받아 보세요.',
    ctaLabel: '코디 추천받기',
    icon: <CoordiPinMannequinIcon />,
  },
  {
    href: '/history',
    title: '코디기록 (내 코디 아카이브)',
    description: '지금까지 추천받고 저장했던 나만의 AI 코디와 착장 기록들을 모아봅니다.',
    ctaLabel: '기록 보러가기',
    icon: <HistoryCalendarIcon />,
  },
  {
    href: '/preference',
    title: '호불호 (스타일 취향 분석)',
    description: '다양한 패션 스타일의 호불호를 선택하고, 내 취향을 분석해 보세요.',
    ctaLabel: '취향 분석하기',
    icon: <PreferenceThumbsIcon />,
  },
  {
    href: '/wardrobe',
    title: '옷장 (나의 옷장 관리)',
    description: '내가 가진 옷들을 등록하고, 카테고리별로 깔끔하게 정리해 보세요.',
    ctaLabel: '내 옷장 관리',
    icon: <WardrobeClosetIcon />,
  },
  {
    href: '/profile',
    title: '프로필 (사용자 정보 설정)',
    description: '성별, 키, 몸무게 등 체형 정보와 회원 설정을 수정하고 관리합니다.',
    ctaLabel: '내 정보 관리',
    icon: <ProfileSettingsIcon />,
  },
];

export function HomeCards({ userName }: { userName: string }) {
  return (
    <main className="flex-1 w-full bg-[radial-gradient(ellipse_at_top,_#ffffff_0%,_#f4f7fa_60%,_#edf2f7_100%)]">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20">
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

        <section aria-label="서비스 메뉴" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MENU_CARDS.map((card) => (
            <article
              key={card.href}
              className="group bg-white rounded-xl border border-slate-200/90 shadow-[0_4px_20px_rgba(30,41,59,0.04)] hover:shadow-[0_10px_28px_rgba(30,41,59,0.08)] hover:border-slate-300/90 transition-all duration-200 p-7 flex flex-col justify-between"
            >
              <div>
                <div className="mb-5 flex justify-center">{card.icon}</div>
                <h2 className="text-[17.5px] font-bold text-slate-900 tracking-tight mb-2.5">{card.title}</h2>
                <p className="text-[13.5px] text-slate-600 leading-[1.6] mb-6">{card.description}</p>
              </div>
              <Link
                href={card.href}
                className="w-full py-2.5 px-4 rounded-lg bg-[#5A7592] hover:bg-[#4B6480] active:bg-[#3F566F] text-white text-[14px] font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#5A7592]"
              >
                <span>{card.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
