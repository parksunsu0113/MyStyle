'use client';

/** 화면을 그리다 생긴 예상 못 한 오류 (DB 일시 오류 등) — Next 기본 영어 오류 화면 대신 보여준다 */
import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-[92%] max-w-md flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-xl font-bold text-slate-900">잠시 문제가 생겼어요</h1>
      <p className="text-sm text-slate-600">일시적인 오류일 수 있어요. 다시 시도하거나 잠시 후 들어와 주세요.</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-lg bg-[#5B7591] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4a6178]"
        >
          다시 시도
        </button>
        <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          홈으로
        </Link>
      </div>
    </main>
  );
}
