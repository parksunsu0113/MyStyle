/**
 * [파일 역할] '5. 코디' 메인 페이지 컴포넌트 (3단계 AI 코디 추천 흐름)
 * - STEP 1 (장소 선택): 카카오맵에서 장소를 검색/선택합니다. (성별/키/몸무게는 미선택·미입력 기본값 전송)
 * - STEP 2 (AI 코디 생성 중): 백엔드(/api/coordinate) 응답을 기다리며 진행 단계(장소 분석 → 코디 선정 → 이미지 생성)를 표시합니다.
 * - STEP 3 (추천 코디 결과): 9:16 마네킹 이미지와 부위별 추천 의상, 추천 이유를 화면에 띄우고 이미지 저장 기능을 제공합니다.
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronRight,
  Download,
  Footprints,
  History,
  Layers,
  LogOut,
  MapPin,
  RotateCcw,
  Shirt,
  Sparkles,
  Trash2,
  Watch,
} from 'lucide-react';
import KakaoPlaceMap from './components/KakaoPlaceMap';
import {
  fetchUserBodySpecFromDB,
  saveCoordiHistoryToDB,
  type UserBodySpecFromDB,
} from './lib/coordiDbBridge';
import type {
  CoordinateApiResponse,
  SavedCoordinateItem,
  SelectedPlace,
} from './types/coordinate';

const INITIAL_PLACE: SelectedPlace = {
  id: 'default-bukhansan',
  placeName: '북한산',
  categoryName: '등산 · 자연',
  lat: 37.6584,
  lng: 126.977,
};

const QUICK_PLACES: SelectedPlace[] = [
  INITIAL_PLACE,
  {
    id: 'preset-seongsu',
    placeName: '성수동 카페거리',
    categoryName: '카페 · 트렌디',
    lat: 37.5445,
    lng: 127.056,
  },
  {
    id: 'preset-hangang',
    placeName: '여의도 한강공원',
    categoryName: '공원 · 피크닉',
    lat: 37.5284,
    lng: 126.9328,
  },
  {
    id: 'preset-coex',
    placeName: '코엑스 전시홀',
    categoryName: '전시 · 실내',
    lat: 37.5116,
    lng: 127.0592,
  },
];

const HISTORY_STORAGE_KEY = 'namane-coordi-history-v1';

type ActiveTab = 'coordi' | 'history' | 'home';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('coordi');
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlace | null>(INITIAL_PLACE);
  // DB(Supabase 등)에서 받아온 사용자 성별/키/몸무게 저장 (기본값: 미선택/미입력)
  const [userBodySpec, setUserBodySpec] = useState<UserBodySpecFromDB>({
    gender: 'unselected',// 'male'(남성) | 'female'(여성) | 'unselected'(미선택)
    height: null,
    weight: null,
  });
  /*
  요기서 바꾸는게 아니라 coordiDbBridge.ts 가서 바꿔야함
  export async function fetchUserBodySpecFromDB(): Promise<UserBodySpecFromDB> {
  return {
    gender: 'male', 
    height: 178,    // 100 ~ 240 사이 숫자 (기본 평균 적용 시 null)
    weight: 70,     // 25 ~ 220 사이 숫자 (기본 평균 적용 시 null)
  };
}
  */

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState<number>(0); // 0: idle, 1: place, 2: outfit, 3: image, 4: done
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CoordinateApiResponse | null>(null);

  const [history, setHistory] = useState<SavedCoordinateItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SavedCoordinateItem[]) : [];
    } catch {
      return [];
    }
  });

  // 페이지 진입 시 DB 브릿지에서 사용자 신체 정보 조회 (미연결 시 미선택/미입력 유지)
  useEffect(() => {
    fetchUserBodySpecFromDB()
      .then((spec) => setUserBodySpec(spec))
      .catch(() => {
        // DB 미연결 시 기본값 유지
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  useEffect(() => {
    if (!isGenerating) return;
    setGenerationStage(1);
    const t1 = window.setTimeout(() => setGenerationStage(2), 900);
    const t2 = window.setTimeout(() => setGenerationStage(3), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isGenerating]);


  const currentTopStep = useMemo(() => {
    if (isGenerating) return 2;
    if (result) return 3;
    return 1;
  }, [isGenerating, result]);

  // '다음 단계' 버튼 클릭 시 백엔드(/api/coordinate)에 코디 + 마네킹 이미지 생성 요청
  const handleGenerateCoordi = async () => {
    if (!selectedPlace) {
      setErrorMessage('먼저 지도에서 장소를 검색하거나 선택해 주세요.');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/coordinate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          placeName: selectedPlace.placeName,
          categoryName: selectedPlace.categoryName,
          gender: userBodySpec.gender,
          height: userBodySpec.height,
          weight: userBodySpec.weight,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data?.recommendation && data?.appliedBodySpec) {
          setResult({
            recommendation: data.recommendation,
            imageBase64: '',
            appliedBodySpec: data.appliedBodySpec,
            imagePromptEn: data.imagePromptEn || '',
          });
        }
        const detailMsg = data?.details ? ` (${data.details})` : '';
        throw new Error(`${data?.error || '코디 생성 요청에 실패했습니다.'}${detailMsg}`);
      }

      const typed = data as CoordinateApiResponse;
      setResult(typed);
      setGenerationStage(4);

      const newRecord: SavedCoordinateItem = {
        id: `${Date.now()}`,
        createdAt: new Date().toLocaleString('ko-KR', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        placeName: selectedPlace.placeName,
        categoryName: selectedPlace.categoryName,
        recommendation: typed.recommendation,
        imageBase64: typed.imageBase64,
        appliedBodySpec: typed.appliedBodySpec,
      };
      setHistory((prev) => [newRecord, ...prev].slice(0, 12));

      // 추후 Supabase DB로 코디 기록 전송하는 연결 함수 호출
      await saveCoordiHistoryToDB({
        placeName: selectedPlace.placeName,
        categoryName: selectedPlace.categoryName,
        recommendation: typed.recommendation,
        imageBase64: typed.imageBase64,
        appliedBodySpec: typed.appliedBodySpec,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
      setErrorMessage(msg);
      setGenerationStage(0);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setErrorMessage(null);
    setGenerationStage(0);
    setActiveTab('coordi');
  };

  const handleDownloadImage = () => {
    if (!result?.imageBase64) return;
    const link = document.createElement('a');
    link.href = result.imageBase64;
    const safeName = (selectedPlace?.placeName || 'coordi').replace(/[^a-zA-Z0-9가-힣_-]/g, '_');
    link.download = `namane-coordi-${safeName}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadHistoryItem = (item: SavedCoordinateItem) => {
    setSelectedPlace({
      id: `history-${item.id}`,
      placeName: item.placeName,
      categoryName: item.categoryName,
      lat: INITIAL_PLACE.lat,
      lng: INITIAL_PLACE.lng,
    });
    setResult({
      recommendation: item.recommendation,
      imageBase64: item.imageBase64,
      appliedBodySpec: item.appliedBodySpec,
      imagePromptEn: '',
    });
    setGenerationStage(4);
    setErrorMessage(null);
    setActiveTab('coordi');
  };

  const outfitItems = result
    ? [
        { key: 'outer', label: '겉옷', value: result.recommendation.outer, icon: Layers },
        { key: 'top', label: '상의', value: result.recommendation.top, icon: Shirt },
        { key: 'bottom', label: '하의', value: result.recommendation.bottom, icon: Layers },
        { key: 'shoes', label: '신발', value: result.recommendation.shoes, icon: Footprints },
        { key: 'acc', label: '장신구', value: result.recommendation.accessories, icon: Watch },
      ]
    : [
        { key: 'outer', label: '겉옷', value: '장소 선택 후 생성', icon: Layers },
        { key: 'top', label: '상의', value: '장소 선택 후 생성', icon: Shirt },
        { key: 'bottom', label: '하의', value: '장소 선택 후 생성', icon: Layers },
        { key: 'shoes', label: '신발', value: '장소 선택 후 생성', icon: Footprints },
        { key: 'acc', label: '장신구', value: '장소 선택 후 생성', icon: Watch },
      ];

  return (
    <div className="studio-canvas-bg min-h-screen text-slate-900">
      {/* Top Bar (3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-[#e8e4fb] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('coordi');
            }}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#5b3ce8] whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f1edff] text-[#6d4aff]">
              <Shirt className="h-4 w-4" />
            </span>
            나만의 코디
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'home'
                  ? 'font-semibold text-[#5b3ce8] underline decoration-[#6d4aff] decoration-2 underline-offset-8'
                  : 'hover:text-[#5b3ce8]'
              }`}
            >
              홈
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('coordi')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'coordi'
                  ? 'font-semibold text-[#5b3ce8] underline decoration-[#6d4aff] decoration-2 underline-offset-8'
                  : 'hover:text-[#5b3ce8]'
              }`}
            >
              AI 코디
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('coordi');
                document.getElementById('place-step-card')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-[#5b3ce8] transition-colors whitespace-nowrap shrink-0"
            >
              지도
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'history'
                  ? 'font-semibold text-[#5b3ce8] underline decoration-[#6d4aff] decoration-2 underline-offset-8'
                  : 'hover:text-[#5b3ce8]'
              }`}
            >
              코디 기록
            </button>
          </nav>

          {/* [나가기 버튼] 실제 메인 페이지 연동 전까지는 아래 예비 홈페이지 화면('메인 페이지')으로 이동합니다. */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1.5 rounded-xl bg-[#6d4aff] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#5b3ce8] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              나가기
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6">
        {activeTab === 'home' ? (
          /* [예비 홈페이지] 실제 메인 파일을 가져오기 전까지 임시로 유지하는 화면 (추후 실제 메인 페이지로 교체하세요) */
          <section className="flex min-h-[70vh] items-center justify-center rounded-3xl border border-[#e7e2fb] bg-white p-10 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">메인 페이지</h1>
          </section>
        ) : activeTab === 'history' ? (
          <section className="rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#f0ecfe] pb-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900">저장된 코디 기록</h1>
                <p className="mt-1 text-sm text-slate-500">
                  최근 생성한 장소별 AI 코디와 마네킹 룩북을 다시 확인할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('coordi')}
                className="rounded-xl border border-[#dcd5fc] bg-[#f7f5ff] px-4 py-2 text-xs font-semibold text-[#5b3ce8] transition-colors hover:bg-[#ede8ff] whitespace-nowrap shrink-0"
              >
                코디 추천으로 돌아가기
              </button>
            </div>

            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <History className="mb-3 h-10 w-10 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">아직 생성된 코디 기록이 없습니다.</p>
                <p className="mt-1 text-xs text-slate-400">
                  장소를 선택하고 AI 코디를 생성하면 이곳에 자동으로 기록됩니다.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {history.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#ebe7fc] bg-[#fcfbff] p-4"
                  >
                    <div className="flex gap-4">
                      <div className="aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-xl border border-[#e8e4fb] bg-white">
                        {item.imageBase64 ? (
                          <img
                            src={item.imageBase64}
                            alt={`${item.placeName} 코디 마네킹`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[11px] text-slate-400">
                            이미지 없음
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-slate-400 tabular-nums">{item.createdAt}</div>
                        <h2 className="mt-0.5 truncate text-base font-bold text-slate-900">
                          {item.placeName}
                        </h2>
                        <p className="text-xs text-[#6d4aff]">
                          {item.categoryName} · {item.appliedBodySpec.height}cm ·{' '}
                          {item.appliedBodySpec.weight}kg
                        </p>
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                          {item.recommendation.top} / {item.recommendation.bottom} /{' '}
                          {item.recommendation.shoes}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#f0ecfe] pt-3">
                      <button
                        type="button"
                        onClick={() => handleLoadHistoryItem(item)}
                        className="rounded-lg bg-[#f1edff] px-3 py-1.5 text-xs font-semibold text-[#5b3ce8] transition-colors hover:bg-[#e4dcff] whitespace-nowrap shrink-0"
                      >
                        결과 불러오기
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(item.id)}
                        aria-label="기록 삭제"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Top 3-Step Indicator matching reference screenshot */}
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
                          isActive || isDone
                            ? 'bg-[#6d4aff] text-white shadow-sm'
                            : 'border border-[#d9d2fa] bg-white text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="h-4 w-4" /> : step.num}
                      </div>
                      <span
                        className={`mt-2 text-xs font-semibold ${
                          isActive || isDone ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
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
                </div>
              </div>
            )}

            {/* Main 3-Column Studio Grid */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
              {/* STEP 1 CARD: 장소 선택 & 신체 치수 입력 */}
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
                    <p className="mt-0.5 text-xs text-slate-500">
                      지도를 검색하고, 장소를 선택해주세요!
                    </p>
                  </div>

                  <KakaoPlaceMap
                    selectedPlace={selectedPlace}
                    onSelectPlace={setSelectedPlace}
                  />

                  {/* Quick Place Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PLACES.map((preset) => {
                      const active = selectedPlace?.placeName === preset.placeName;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setSelectedPlace(preset)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#6d4aff] text-white'
                              : 'bg-[#f4f1ff] text-slate-600 hover:bg-[#ebe5ff]'
                          }`}
                        >
                          {preset.placeName}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Place Summary */}
                  {selectedPlace && (
                    <div className="flex items-center justify-between rounded-2xl border border-[#e7e2fb] bg-[#faf9ff] px-3.5 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ede8ff] to-[#dcd4ff] text-[#5b3ce8]">
                          <MapPin className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {selectedPlace.placeName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {selectedPlace.categoryName}
                          </p>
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
                  className="mt-5 flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-[#6d4aff] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(109,74,255,0.28)] transition-all hover:bg-[#5b3ce8] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isGenerating ? 'AI 코디 생성 중...' : '다음 단계'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </section>

              {/* STEP 2 CARD: AI 코디 생성 중 */}
              <section className="flex flex-col justify-between rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-[0_12px_36px_rgba(91,60,232,0.06)] xl:col-span-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        isGenerating || generationStage === 4
                          ? 'bg-[#6d4aff] text-white'
                          : 'bg-[#ede8ff] text-[#5b3ce8]'
                      }`}
                    >
                      2
                    </span>
                    <h2 className="text-lg font-bold text-slate-900">
                      {isGenerating
                        ? 'AI 코디 생성 중'
                        : generationStage === 4
                          ? 'AI 코디 분석 완료'
                          : 'AI 코디 대기 중'}
                    </h2>
                  </div>

                  <p className="mt-4 text-center text-sm leading-relaxed text-slate-600">
                    {isGenerating
                      ? '선택한 장소에 어울리는 최적의 코디를 만들고 있어요!'
                      : generationStage === 4
                        ? `${selectedPlace?.placeName || '장소'} TPO 분석과 마네킹 이미지 생성이 완료되었습니다.`
                        : '왼쪽에서 장소를 선택한 뒤 다음 단계를 눌러주세요.'}
                  </p>
                </div>

                {/* Center Halo Graphic */}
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

                {/* Sub-step pipeline */}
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
                            <div
                              className={`absolute left-1/2 top-3 h-[2px] w-full ${
                                done ? 'bg-[#6d4aff]' : 'bg-[#e6e0fb]'
                              }`}
                            />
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
                          <span
                            className={`mt-2 text-[11px] font-semibold ${
                              done || active ? 'text-[#5b3ce8]' : 'text-slate-400'
                            }`}
                          >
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
                        : '장소 선택 후 자동 실행됩니다'}
                  </div>
                </div>
              </section>

              {/* STEP 3 CARD: 추천 코디 결과 (9:16 마네킹 + 아이템 리스트) */}
              <section className="flex flex-col justify-between rounded-3xl border border-[#e7e2fb] bg-white p-6 shadow-[0_12px_36px_rgba(91,60,232,0.06)] xl:col-span-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                          result
                            ? 'bg-[#6d4aff] text-white'
                            : 'bg-[#ede8ff] text-[#5b3ce8]'
                        }`}
                      >
                        3
                      </span>
                      <h2 className="text-lg font-bold text-slate-900">추천 코디 결과</h2>
                    </div>

                    {result?.appliedBodySpec && (
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {result.appliedBodySpec.genderLabel} · {result.appliedBodySpec.height}cm ·{' '}
                        {result.appliedBodySpec.weight}kg
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-slate-700">
                    {result ? (
                      <>
                        <strong className="font-bold text-slate-900">
                          {selectedPlace?.placeName}
                        </strong>
                        에 어울리는 AI 코디가 완성되었어요!
                      </>
                    ) : (
                      '생성된 9:16 마네킹 룩북과 부위별 코디가 이곳에 표시됩니다.'
                    )}
                  </p>

                  {/* 9:16 Mannequin Viewer + Side Clothing List */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12 items-start">
                    {/* 9:16 Viewer */}
                    <div className="sm:col-span-7">
                      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-[#ece8fb] bg-[#f6f5fb]">
                        {isGenerating ? (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                            <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#d8cffc] border-t-[#6d4aff]" />
                            <p className="text-xs font-semibold text-[#5b3ce8]">
                              9:16 마네킹 이미지 생성 중...
                            </p>
                            <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-[#e8e3fb]" />
                            <div className="h-3 w-1/2 animate-pulse rounded bg-[#e8e3fb]" />
                          </div>
                        ) : result?.imageBase64 ? (
                          <img
                            src={result.imageBase64}
                            alt={`${selectedPlace?.placeName || '추천'} AI 코디 마네킹 전신`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                            <svg
                              viewBox="0 0 120 220"
                              className="mb-3 h-40 w-24 text-[#cfc7f5]"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle cx="60" cy="24" r="13" fill="currentColor" />
                              <path
                                d="M40 48C40 42 46 39 60 39C74 39 80 42 80 48L89 102L77 104L74 68L72 122L78 205H64L60 140L56 205H42L48 122L46 68L43 104L31 102L40 48Z"
                                fill="currentColor"
                              />
                            </svg>
                            <p className="text-xs font-semibold text-slate-600">
                              9:16 전신 마네킹 뷰어
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                              장소 선택 후 다음 단계를 누르면
                              <br />
                              착장 마네킹 이미지가 렌더링됩니다.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Side Item Cards */}
                    <div className="space-y-2.5 sm:col-span-5">
                      {outfitItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.key}
                            className="rounded-2xl border border-[#ece8fb] bg-[#fbfaff] p-3"
                          >
                            <div className="flex items-center gap-2 text-xs font-bold text-[#5b3ce8]">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#efeafe]">
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span>{item.label}</span>
                            </div>
                            <p className="mt-1.5 text-xs font-medium leading-snug text-slate-800">
                              {item.value}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reason Box */}
                  {result?.recommendation.reason && (
                    <div className="mt-4 rounded-2xl border border-[#ece8fb] bg-[#f9f8ff] p-3.5">
                      <p className="text-xs font-bold text-slate-800">추천 이유 및 스타일 포인트</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {result.recommendation.reason}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {result.appliedBodySpec.bodyNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#d9d1fb] bg-white px-4 text-xs font-bold text-[#5b3ce8] transition-colors hover:bg-[#f6f4ff] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    다시 검색하기
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    disabled={!result?.imageBase64}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#6d4aff] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#5b3ce8] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    이미지 저장하기
                  </button>
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
