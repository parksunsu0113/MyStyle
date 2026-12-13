'use client';

/**
 * STEP 3 카드: 9:16 마네킹 이미지 + 부위별 추천 의상 + 추천 이유 (백수민 App.tsx에서 옮김)
 */

import { useState } from 'react';
import { Download, Footprints, Layers, RotateCcw, Shirt, Watch } from 'lucide-react';
import type { CoordiResultData } from '@/lib/coordi/types';

interface CoordiResultProps {
  result: CoordiResultData | null;
  isGenerating: boolean;
  placeName: string | null;
  bodyLabel: string;
  onReset: () => void;
}

export function CoordiResult({ result, isGenerating, placeName, bodyLabel, onReset }: CoordiResultProps) {
  const [downloading, setDownloading] = useState(false);

  const pending = '장소 선택 후 생성';
  const outfitItems = [
    { key: 'outer', label: '겉옷', value: result?.recommendation.outer ?? pending, icon: Layers },
    { key: 'top', label: '상의', value: result?.recommendation.top ?? pending, icon: Shirt },
    { key: 'bottom', label: '하의', value: result?.recommendation.bottom ?? pending, icon: Layers },
    { key: 'shoes', label: '신발', value: result?.recommendation.shoes ?? pending, icon: Footprints },
    { key: 'acc', label: '장신구', value: result?.recommendation.accessories ?? pending, icon: Watch },
  ];

  // 서명 URL은 다른 도메인이라 a[download]가 안 먹으므로 blob으로 받아서 저장
  const handleDownload = async () => {
    if (!result?.imageUrl) return;
    setDownloading(true);
    try {
      const res = await fetch(result.imageUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'png';
      const safeName = (placeName || 'coordi').replace(/[^a-zA-Z0-9가-힣_-]/g, '_');
      const link = document.createElement('a');
      link.href = url;
      link.download = `mystyle-coordi-${safeName}.${ext}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(result.imageUrl, '_blank', 'noopener');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="flex flex-col justify-between rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-[0_12px_36px_rgba(91,60,232,0.06)] xl:col-span-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                result ? 'bg-[#6d4aff] text-white' : 'bg-[#ede8ff] text-[#5b3ce8]'
              }`}
            >
              3
            </span>
            <h2 className="text-lg font-bold text-slate-900">추천 코디 결과</h2>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">{bodyLabel}</span>
        </div>

        <p className="mt-2 text-sm text-slate-700">
          {result ? (
            <>
              <strong className="font-bold text-slate-900">{placeName}</strong>에 어울리는 AI 코디가 완성되었어요!
            </>
          ) : (
            '생성된 9:16 마네킹 룩북과 부위별 코디가 이곳에 표시됩니다.'
          )}
        </p>

        <div className="mt-5 grid grid-cols-1 items-start gap-4 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-[#ece8fb] bg-[#f6f5fb]">
              {isGenerating ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d8cffc] border-t-[#6d4aff]" />
                  <p className="text-xs font-semibold text-[#5b3ce8]">9:16 마네킹 이미지 생성 중...</p>
                  <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-[#e8e3fb]" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-[#e8e3fb]" />
                </div>
              ) : result?.imageUrl ? (
                // 서명 URL(1시간)이라 next/image 최적화 대상에서 제외
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.imageUrl}
                  alt={`${placeName || '추천'} AI 코디 마네킹 전신`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <svg viewBox="0 0 120 220" className="mb-3 h-40 w-24 text-[#cfc7f5]" fill="none" aria-hidden="true">
                    <circle cx="60" cy="24" r="13" fill="currentColor" />
                    <path
                      d="M40 48C40 42 46 39 60 39C74 39 80 42 80 48L89 102L77 104L74 68L72 122L78 205H64L60 140L56 205H42L48 122L46 68L43 104L31 102L40 48Z"
                      fill="currentColor"
                    />
                  </svg>
                  {result ? (
                    <>
                      <p className="text-xs font-semibold text-slate-600">이미지를 만들지 못했어요</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        추천 코디 글은 저장되었어요.
                        <br />
                        잠시 후 다시 시도해 보세요.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-slate-600">9:16 전신 마네킹 뷰어</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        장소 선택 후 다음 단계를 누르면
                        <br />
                        착장 마네킹 이미지가 렌더링됩니다.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5 sm:col-span-5">
            {outfitItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className="rounded-2xl border border-[#ece8fb] bg-[#fbfaff] p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#5b3ce8]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#efeafe]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{item.label}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-snug text-slate-800">{item.value}</p>
                </div>
              );
            })}
          </div>
        </div>

        {result?.recommendation.reason && (
          <div className="mt-4 rounded-2xl border border-[#ece8fb] bg-[#f9f8ff] p-3.5">
            <p className="text-xs font-bold text-slate-800">추천 이유 및 스타일 포인트</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{result.recommendation.reason}</p>
            <p className="mt-1.5 text-[11px] text-slate-400">프로필 신체 정보({bodyLabel}) 기준</p>
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onReset}
          className="flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#d9d1fb] bg-white px-4 text-xs font-bold text-[#5b3ce8] transition-colors hover:bg-[#f6f4ff]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          다시 검색하기
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!result?.imageUrl || downloading}
          className="flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#6d4aff] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#5b3ce8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          이미지 저장하기
        </button>
      </div>
    </section>
  );
}
