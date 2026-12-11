'use client';

/**
 * ============================================================================
 * [파일명] src/views/CoordiHistoryPage.tsx
 * [역할] 코디기록 (내 코디 아카이브) 연결용 임시 페이지 (React / Next.js 공용)
 * [설명]
 *   - 담당 팀원이 실제 코디기록 아카이브 페이지를 개발해 연결할 예정입니다.
 *   - 현재는 페이지 이름과 홈으로 돌아가기 버튼만 표시합니다.
 * ============================================================================
 */

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { PageRoute } from '../types/routes';

interface PlaceholderPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const CoordiHistoryPage: React.FC<PlaceholderPageProps> = ({ onNavigate }) => {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center space-y-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          코디기록 (내 코디 아카이브)
        </h1>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>홈으로 돌아가기</span>
        </button>
      </div>
    </main>
  );
};
