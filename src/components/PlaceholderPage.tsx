import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

/** 아직 기능이 연결되지 않은 페이지 (이가흔 임시 페이지 이식) */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center space-y-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">준비 중인 기능이에요.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>홈으로 돌아가기</span>
        </Link>
      </div>
    </main>
  );
}
