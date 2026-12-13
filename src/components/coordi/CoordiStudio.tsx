'use client';

/**
 * 코디 화면 (백수민 App.tsx의 3단계 흐름에서 옮김)
 * STEP 1 장소 선택 → STEP 2 AI 코디 생성 중 → STEP 3 결과.
 * 신체 정보는 서버가 프로필에서 읽으므로 장소만 보낸다. 기록은 서버(Supabase)에 저장되고 localStorage는 쓰지 않는다.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { createSingleFlight } from '@/lib/single-flight';
import Link from 'next/link';
import { AlertCircle, Check, ChevronRight, MapPin, Sparkles } from 'lucide-react';
import KakaoPlaceMap from './KakaoPlaceMap';
import KnownLimits from '@/components/common/KnownLimits';
import { COORDI_NOTICES, RETRY_HINT } from '@/lib/notices';
import { CoordiResult } from './CoordiResult';
import type { CoordiResultData, SelectedPlace } from '@/lib/coordi/types';

const INITIAL_PLACE: SelectedPlace = {
  id: 'default-bukhansan',
  placeName: '북한산',
  categoryName: '등산 · 자연',
  lat: 37.6584,
  lng: 126.977,
};

const QUICK_PLACES: SelectedPlace[] = [
  INITIAL_PLACE,
  { id: 'preset-seongsu', placeName: '성수동 카페거리', categoryName: '카페 · 트렌디', lat: 37.5445, lng: 127.056 },
  { id: 'preset-hangang', placeName: '여의도 한강공원', categoryName: '공원 · 피크닉', lat: 37.5284, lng: 126.9328 },
  { id: 'preset-coex', placeName: '코엑스 전시홀', categoryName: '전시 · 실내', lat: 37.5116, lng: 127.0592 },
];

export function CoordiStudio({ bodyLabel }: { bodyLabel: string }) {
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlace | null>(INITIAL_PLACE);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState(0); // 0 대기, 1 장소, 2 코디, 3 이미지, 4 완료
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needProfile, setNeedProfile] = useState(false);
  // 서버·네트워크 오류처럼 다시 시도하면 될 수 있는 실패인지 (하루 횟수 초과·입력 문제는 제외)
  const [errorRetryable, setErrorRetryable] = useState(false);
  const [result, setResult] = useState<CoordiResultData | null>(null);
  const [resultPlace, setResultPlace] = useState<string | null>(null);

  useEffect(() => {
    if (!isGenerating) return;
    const t1 = window.setTimeout(() => setGenerationStage(2), 900);
    const t2 = window.setTimeout(() => setGenerationStage(3), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isGenerating]);

  const currentTopStep = useMemo(() => (isGenerating ? 2 : result ? 3 : 1), [isGenerating, result]);

  // 빠른 두 번 클릭이 요청 두 개(기록 2건·사용 횟수 2회)를 만들지 않게 즉시 잠근다
  const generateLock = useRef(createSingleFlight());

  const handleGenerateCoordi = () => {
    if (!selectedPlace) {
      setErrorRetryable(false);
      setErrorMessage('먼저 지도에서 장소를 검색하거나 선택해 주세요.');
      return;
    }
    void generateLock.current.run(() => generateCoordi(selectedPlace));
  };

  const generateCoordi = async (place: NonNullable<typeof selectedPlace>) => {
    setErrorMessage(null);
    setNeedProfile(false);
    setErrorRetryable(false);
    setGenerationStage(1);
    let retryable = true;
    setIsGenerating(true);
    try {
      const response = await fetch('/api/coordinate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ place }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        if (data?.needProfile) setNeedProfile(true);
        retryable = response.status >= 500;
        throw new Error(data?.error || '코디 생성 요청에 실패했습니다.');
      }
      setResult(data as CoordiResultData);
      setResultPlace(place.placeName);
      setGenerationStage(4);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
      setErrorRetryable(retryable);
      setGenerationStage(0);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setResultPlace(null);
    setErrorMessage(null);
    setNeedProfile(false);
    setGenerationStage(0);
  };

  return (
    <main className="mx-auto w-full max-w-[1380px] px-6 py-8">
      <KnownLimits items={COORDI_NOTICES} className="mx-auto mb-6 max-w-2xl" />

      {/* 상단 3단계 표시 */}
      <div className="mx-auto mb-7 max-w-2xl">
        <div className="grid grid-cols-3 items-center">
          {[
            { num: 1, title: '장소 선택' },
            { num: 2, title: 'AI 코디 생성' },
            { num: 3, title: '코디 결과' },
          ].map((step, idx) => {
            const isActive = currentTopStep === step.num;
            const isDone = currentTopStep > step.num;
            return (
              <div key={step.num} className="relative flex flex-col items-center">
                {idx < 2 && (
                  <div
                    className={`absolute left-1/2 top-4 h-[2px] w-full ${
                      currentTopStep > step.num ? 'bg-[#6d4aff]' : 'bg-[#dfd9fb]'
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors ${
                    isActive || isDone ? 'bg-[#6d4aff] text-white shadow-sm' : 'border border-[#d9d2fa] bg-white text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : step.num}
                </div>
                <span className={`mt-2 text-xs font-semibold ${isActive || isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div className="flex-1">
            <p className="font-semibold">코디 생성 중 확인이 필요합니다</p>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-700">{errorMessage}</p>
            {errorRetryable && <p className="mt-1 text-[11px] leading-relaxed text-rose-600/80">{RETRY_HINT}</p>}
            {needProfile && (
              <Link href="/profile" className="mt-2 inline-block text-xs font-bold text-[#5b3ce8] underline underline-offset-4">
                프로필에서 신체 정보 입력하기 →
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12">
        {/* STEP 1: 장소 선택 */}
        <section
          id="place-step-card"
          className="flex flex-col justify-between rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-[0_12px_36px_rgba(91,60,232,0.06)] xl:col-span-4"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6d4aff] text-xs font-bold text-white tabular-nums">
                1
              </span>
              <h1 className="text-lg font-bold text-slate-900">장소 선택</h1>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-800">어디로 가시나요?</p>
              <p className="mt-0.5 text-xs text-slate-500">지도를 검색하고, 장소를 선택해주세요!</p>
            </div>

            <KakaoPlaceMap selectedPlace={selectedPlace} onSelectPlace={setSelectedPlace} />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PLACES.map((preset) => {
                const active = selectedPlace?.placeName === preset.placeName;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPlace(preset)}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active ? 'bg-[#6d4aff] text-white' : 'bg-[#f4f1ff] text-slate-600 hover:bg-[#ebe5ff]'
                    }`}
                  >
                    {preset.placeName}
                  </button>
                );
              })}
            </div>

            {selectedPlace && (
              <div className="flex items-center justify-between rounded-2xl border border-[#e7e2fb] bg-[#faf9ff] px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ede8ff] to-[#dcd4ff] text-[#5b3ce8]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{selectedPlace.placeName}</p>
                    <p className="truncate text-xs text-slate-500">{selectedPlace.categoryName}</p>
                  </div>
                </div>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6d4aff] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleGenerateCoordi}
            disabled={isGenerating || !selectedPlace}
            className="mt-5 flex h-12 w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#6d4aff] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(109,74,255,0.28)] transition-all hover:bg-[#5b3ce8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? 'AI 코디 생성 중...' : '다음 단계'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </section>

        {/* STEP 2: AI 코디 생성 중 */}
        <section className="flex flex-col justify-between rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-[0_12px_36px_rgba(91,60,232,0.06)] xl:col-span-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  isGenerating || generationStage === 4 ? 'bg-[#6d4aff] text-white' : 'bg-[#ede8ff] text-[#5b3ce8]'
                }`}
              >
                2
              </span>
              <h2 className="text-lg font-bold text-slate-900">
                {isGenerating ? 'AI 코디 생성 중' : generationStage === 4 ? 'AI 코디 분석 완료' : 'AI 코디 대기 중'}
              </h2>
            </div>
            <p className="mt-4 text-center text-sm leading-relaxed text-slate-600">
              {isGenerating
                ? '선택한 장소에 어울리는 최적의 코디를 만들고 있어요!'
                : generationStage === 4
                  ? `${resultPlace || '장소'} TPO 분석과 마네킹 이미지 생성이 완료되었습니다.`
                  : '왼쪽에서 장소를 선택한 뒤 다음 단계를 눌러주세요.'}
            </p>
          </div>

          <div className="my-8 flex flex-col items-center justify-center">
            <div
              className={`relative flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-b from-[#f3efff] to-[#fbfaff] ${
                isGenerating ? 'animate-pulse' : ''
              }`}
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#efeafe] text-[#6d4aff]">
                <Sparkles className={`h-9 w-9 ${isGenerating ? 'animate-spin' : ''}`} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-3 items-start text-center">
              {[
                { id: 1, label: '장소 분석' },
                { id: 2, label: '코디 선정' },
                { id: 3, label: '이미지 생성' },
              ].map((sub, idx) => {
                const done = generationStage > sub.id || generationStage === 4;
                const active = isGenerating && generationStage === sub.id;
                return (
                  <div key={sub.id} className="relative flex flex-col items-center">
                    {idx < 2 && (
                      <div className={`absolute left-1/2 top-3 h-[2px] w-full ${done ? 'bg-[#6d4aff]' : 'bg-[#e6e0fb]'}`} />
                    )}
                    <div
                      className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                        done
                          ? 'bg-[#6d4aff] text-white'
                          : active
                            ? 'border-2 border-[#6d4aff] bg-white text-[#6d4aff]'
                            : 'border border-[#d8d0fa] bg-white text-slate-400'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : sub.id}
                    </div>
                    <span className={`mt-2 text-[11px] font-semibold ${done || active ? 'text-[#5b3ce8]' : 'text-slate-400'}`}>
                      {sub.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center rounded-full bg-[#f3f0ff] px-4 py-3 text-xs font-semibold text-[#5b3ce8]">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {isGenerating
                ? '잠시만 기다려주세요!'
                : generationStage === 4
                  ? '오른쪽에서 코디 결과를 확인하세요'
                  : '장소 선택 후 다음 단계를 눌러주세요'}
            </div>
          </div>
        </section>

        {/* STEP 3: 결과 */}
        <CoordiResult
          result={result}
          isGenerating={isGenerating}
          placeName={resultPlace}
          bodyLabel={bodyLabel}
          onReset={handleReset}
        />
      </div>
    </main>
  );
}
