'use client';

/**
 * [파일 역할] 카카오맵 지도 표시 및 장소 키워드 검색 컴포넌트
 * - 카카오맵 JavaScript SDK(&libraries=services)를 동적으로 불러와 지도를 렌더링합니다.
 * - 검색창 입력 시 Places().keywordSearch()로 장소를 검색하고, 마커/목록 클릭 시 선택된 장소를 부모 컴포넌트로 전달합니다.
 */

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import type { SelectedPlace } from '@/lib/coordi/types';
import type {
  KakaoCustomOverlayInstance,
  KakaoMapInstance,
  KakaoMarkerInstance,
  KakaoPlaceResult,
} from '@/types/kakao';

interface KakaoPlaceMapProps {
  selectedPlace: SelectedPlace | null;
  onSelectPlace: (place: SelectedPlace) => void;
}

const DEFAULT_CENTER = { lat: 37.6584, lng: 126.977 }; // 북한산 부근 기본 중심좌표

function formatCategoryShort(rawCategory: string): string {
  if (!rawCategory) return '일반 장소';
  const segments = rawCategory
    .split('>')
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length >= 2) {
    return `${segments[segments.length - 2]} · ${segments[segments.length - 1]}`;
  }
  return segments[0] || rawCategory;
}

export default function KakaoPlaceMap({
  selectedPlace,
  onSelectPlace,
}: KakaoPlaceMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<KakaoMapInstance | null>(null);
  const markersRef = useRef<KakaoMarkerInstance[]>([]);
  const overlayRef = useRef<KakaoCustomOverlayInstance | null>(null);

  const [keyword, setKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<KakaoPlaceResult[]>([]);
  // 환경변수에서 카카오맵 JavaScript 앱 키 읽기 (빌드 시 치환)
  const kakaoJsKey = (process.env.NEXT_PUBLIC_KAKAO_MAP_JS_KEY || '').trim();
  const [sdkStatus, setSdkStatus] = useState<'loading' | 'ready' | 'missing-key' | 'error'>(
    kakaoJsKey ? 'loading' : 'missing-key'
  );
  // 지도 첫 생성 때만 쓰는 시작 위치 (이후 선택은 renderSelectedPin으로 반영)
  const initialPlaceRef = useRef(selectedPlace);
  const [searchMessage, setSearchMessage] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);


  const clearMapMarkers = () => {
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }
  };

  const renderSelectedPin = (place: SelectedPlace, targetMap?: KakaoMapInstance | null) => {
    const map = targetMap ?? mapInstanceRef.current;
    if (!map || !window.kakao?.maps) return;

    if (overlayRef.current) {
      overlayRef.current.setMap(null);
      overlayRef.current = null;
    }

    const pos = new window.kakao.maps.LatLng(place.lat, place.lng);
    map.panTo(pos);

    const badge = document.createElement('div');
    badge.style.cssText =
      'background:#6d4aff;color:#ffffff;padding:6px 14px;border-radius:9999px;font-size:12px;font-weight:700;box-shadow:0 8px 20px rgba(109,74,255,0.35);white-space:nowrap;transform:translateY(-42px);';
    badge.textContent = place.placeName;

    const overlay = new window.kakao.maps.CustomOverlay({
      position: pos,
      content: badge,
      yAnchor: 1,
      map,
    });
    overlayRef.current = overlay;
  };

  // 카카오맵 SDK 스크립트 로드 및 지도 초기화
  useEffect(() => {
    if (!kakaoJsKey) return;

    let isMounted = true;

    const initMap = () => {
      if (!isMounted || !window.kakao?.maps || !mapContainerRef.current) return;
      window.kakao.maps.load(() => {
        if (!isMounted || !window.kakao?.maps || !mapContainerRef.current) return;
        const startPlace = initialPlaceRef.current;
        const center = new window.kakao.maps.LatLng(
          startPlace?.lat ?? DEFAULT_CENTER.lat,
          startPlace?.lng ?? DEFAULT_CENTER.lng
        );
        const map = new window.kakao.maps.Map(mapContainerRef.current, {
          center,
          level: 5,
        });
        mapInstanceRef.current = map;
        setSdkStatus('ready');
        map.relayout?.();
        map.setCenter(center);
        requestAnimationFrame(() => {
          map.relayout?.();
          map.setCenter(center);
        });

        if (startPlace) {
          renderSelectedPin(startPlace, map);
        }
      });
    };

    if (window.kakao?.maps) {
      initMap();
      return () => {
        isMounted = false;
      };
    }

    const expectedSrc = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(
      kakaoJsKey
    )}&libraries=services&autoload=false`;
    const existingScript = document.getElementById('kakao-maps-sdk') as HTMLScriptElement | null;
    if (existingScript) {
      if (
        existingScript.dataset.status === 'error' ||
        existingScript.src !== expectedSrc
      ) {
        existingScript.remove();
      } else {
        existingScript.addEventListener('load', initMap);
        return () => {
          isMounted = false;
          existingScript.removeEventListener('load', initMap);
        };
      }
    }

    const script = document.createElement('script');
    script.id = 'kakao-maps-sdk';
    script.async = true;
    script.dataset.status = 'loading';
    script.src = expectedSrc;
    script.onload = () => {
      script.dataset.status = 'loaded';
      initMap();
    };
    script.onerror = () => {
      script.dataset.status = 'error';
      if (isMounted) setSdkStatus('error');
    };
    document.head.appendChild(script);

    return () => {
      isMounted = false;
    };
  }, [kakaoJsKey]);

  const handleSelectKakaoItem = (item: KakaoPlaceResult) => {
    const lat = Number(item.y);
    const lng = Number(item.x);
    const mapped: SelectedPlace = {
      id: item.id,
      placeName: item.place_name,
      categoryName: formatCategoryShort(item.category_name || item.category_group_name || ''),
      addressName: item.address_name,
      roadAddressName: item.road_address_name,
      lat,
      lng,
    };
    onSelectPlace(mapped);
    renderSelectedPin(mapped);
  };

  // 검색창 제출 시 카카오 Places 키워드 검색 실행
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    if (!trimmed) {
      setSearchMessage('검색할 장소명을 입력해 주세요.');
      return;
    }

    if (sdkStatus !== 'ready' || !window.kakao?.maps?.services) {
      // 키가 없거나 로드 실패 시에도 직접 입력 장소명으로 선택 가능하게 지원
      onSelectPlace({
        id: `custom-${Date.now()}`,
        placeName: trimmed,
        categoryName: '사용자 지정 장소',
        lat: DEFAULT_CENTER.lat,
        lng: DEFAULT_CENTER.lng,
      });
      setSearchMessage('입력한 장소를 선택했습니다.');
      return;
    }

    setSearchMessage('');
    const ps = new window.kakao.maps.services.Places();
    ps.keywordSearch(trimmed, (data, status) => {
      if (status === window.kakao?.maps.services.Status.OK && data.length > 0) {
        const topResults = data.slice(0, 6);
        setSearchResults(topResults);

        clearMapMarkers();
        const map = mapInstanceRef.current;
        if (map && window.kakao?.maps) {
          topResults.forEach((item) => {
            const pos = new window.kakao!.maps.LatLng(Number(item.y), Number(item.x));
            const marker = new window.kakao!.maps.Marker({
              position: pos,
              map,
            });
            window.kakao!.maps.event.addListener(marker, 'click', () => {
              handleSelectKakaoItem(item);
            });
            markersRef.current.push(marker);
          });

          const first = topResults[0];
          const firstPos = new window.kakao.maps.LatLng(Number(first.y), Number(first.x));
          map.setCenter(firstPos);
          map.setLevel(4);
        }
      } else if (status === window.kakao?.maps.services.Status.ZERO_RESULT) {
        setSearchResults([]);
        setSearchMessage('검색 결과가 없습니다. 다른 키워드로 시도해 보세요.');
      } else {
        setSearchResults([]);
        setSearchMessage('장소 검색 중 오류가 발생했습니다.');
      }
    });
  };

  const handleMoveCurrentLocation = () => {
    if (!navigator.geolocation || !mapInstanceRef.current || !window.kakao?.maps) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latlng = new window.kakao!.maps.LatLng(
          pos.coords.latitude,
          pos.coords.longitude
        );
        mapInstanceRef.current?.panTo(latlng);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleSearch} className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="장소를 검색해보세요!"
          aria-label="장소 키워드 검색"
          className="h-11 w-full rounded-xl border border-[#e3defa] bg-white pl-10 pr-20 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#6d4aff] focus:outline-none focus:ring-2 focus:ring-[#6d4aff]/15"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#f1edff] px-3 py-1.5 text-xs font-semibold text-[#5b3ce8] transition-colors hover:bg-[#e5ddff] whitespace-nowrap shrink-0"
        >
          검색
        </button>
      </form>

      <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-[#e7e2fb] bg-[#f4f1ff]">
        <div ref={mapContainerRef} className="h-full w-full" />

        {sdkStatus !== 'ready' && (
          <div className="absolute inset-0 z-10 flex h-full w-full flex-col items-center justify-center bg-[#f4f1ff] px-5 text-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#6d4aff]/12 text-[#6d4aff]">
              <MapPin className="h-5 w-5" />
            </div>
            {selectedPlace ? (
              <div className="mb-2 rounded-full bg-[#6d4aff] px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                {selectedPlace.placeName}
              </div>
            ) : null}
            <p className="text-xs font-medium text-slate-600">
              {sdkStatus === 'missing-key'
                ? 'NEXT_PUBLIC_KAKAO_MAP_JS_KEY 설정 시 실시간 카카오 지도가 표시됩니다.'
                : sdkStatus === 'error'
                  ? '카카오맵 SDK를 불러오지 못했습니다. (JavaScript 키 여부, Web 도메인 등록, 카카오맵 ON 설정 확인)'
                  : '카카오맵을 불러오는 중입니다...'}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              검색창에 장소를 입력하면 바로 코디 분석을 테스트할 수 있습니다.
            </p>
          </div>
        )}

        {sdkStatus === 'ready' && (
          <button
            type="button"
            onClick={handleMoveCurrentLocation}
            disabled={isLocating}
            title="현재 위치로 이동"
            aria-label="현재 위치로 이동"
            className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <LocateFixed className="h-4 w-4" />
          </button>
        )}
      </div>

      {searchMessage && (
        <p className="text-xs text-[#6d4aff]">{searchMessage}</p>
      )}

      {searchResults.length > 0 && (
        <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-[#ebe7fc] bg-[#faf9ff] p-1.5">
          {searchResults.map((item) => {
            const isSelected = selectedPlace?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectKakaoItem(item)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? 'bg-[#6d4aff] text-white'
                    : 'bg-white text-slate-700 hover:bg-[#f2eeff]'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate font-semibold">{item.place_name}</div>
                  <div
                    className={`truncate text-[11px] ${
                      isSelected ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {item.road_address_name || item.address_name}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[11px] ${
                    isSelected ? 'text-white/90' : 'text-[#6d4aff]'
                  }`}
                >
                  {formatCategoryShort(item.category_name)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
