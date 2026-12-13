'use client';

/**
 * 코디 기록 카드 목록 (백수민 App.tsx 기록 탭에서 옮김, localStorage 대신 Supabase)
 */

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { History, Trash2 } from 'lucide-react';
import type { CoordiHistoryItem } from '@/lib/coordi/history';
import { deleteCoordi } from './actions';
import { formatKstDateTime } from '@/lib/format/date';

export function HistoryList({ items }: { items: CoordiHistoryItem[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const handleDelete = (item: CoordiHistoryItem) => {
    if (!window.confirm(`'${item.placeName}' 코디 기록을 삭제할까요? 이미지도 함께 지워지고 되돌릴 수 없어요.`)) return;
    setError(null);
    setPendingId(item.id);
    startTransition(async () => {
      try {
        const res = await deleteCoordi(item.id);
        if (!res.ok) setError(res.error);
      } catch {
        // 네트워크 끊김 등으로 액션 자체가 실패해도 화면 전체 오류 대신 안내만 보여준다
        setError('삭제하지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.');
      } finally {
        setPendingId(null);
        router.refresh();
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#ddd6fb] bg-white px-6 py-16 text-center">
        <History className="mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm font-semibold text-slate-700">아직 생성된 코디 기록이 없습니다.</p>
        <p className="mt-1 text-xs text-slate-400">장소를 선택하고 AI 코디를 생성하면 이곳에 자동으로 기록됩니다.</p>
        <Link
          href="/coordi"
          className="mt-5 rounded-full bg-[#6d4aff] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#5b3ce8]"
        >
          코디 추천받으러 가기
        </Link>
      </div>
    );
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const r = item.recommendation;
          const lines = [
            ['겉옷', r.outer],
            ['상의', r.top],
            ['하의', r.bottom],
            ['신발', r.shoes],
            ['장신구', r.accessories],
          ];
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border border-[#ebe7fc] bg-[#fcfbff] p-4 ${
                pendingId === item.id ? 'opacity-50' : ''
              }`}
            >
              <div className="flex gap-4">
                <div className="aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-xl border border-[#e8e4fb] bg-white">
                  {item.imageUrl ? (
                    // 서명 URL(1시간)이라 next/image 최적화 대상에서 제외
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={`${item.placeName} 코디 마네킹`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-slate-400">이미지 없음</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs tabular-nums text-slate-400">{formatKstDateTime(item.createdAt)}</div>
                  <h2 className="mt-0.5 truncate text-base font-bold text-slate-900">{item.placeName}</h2>
                  <p className="truncate text-xs text-[#6d4aff]">{item.categoryName}</p>
                  <dl className="mt-2 space-y-0.5 text-xs leading-relaxed text-slate-600">
                    {lines.map(([label, value]) => (
                      <div key={label} className="flex gap-1.5">
                        <dt className="shrink-0 font-semibold text-slate-500">{label}</dt>
                        <dd className="line-clamp-2">{value || '-'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {r.reason && <p className="mt-3 line-clamp-3 text-[11px] leading-relaxed text-slate-500">{r.reason}</p>}

              <div className="mt-4 flex items-center justify-end border-t border-[#f0ecfe] pt-3">
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  disabled={pendingId !== null}
                  aria-label={`${item.placeName} 코디 기록 삭제`}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  삭제
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
