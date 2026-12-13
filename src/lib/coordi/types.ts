/** 지도에서 고른 장소 (백수민 types/coordinate.ts) */
export interface SelectedPlace {
  id: string;
  placeName: string;
  categoryName: string;
  addressName?: string;
  roadAddressName?: string;
  lat: number;
  lng: number;
}

/** AI 코디 추천 결과 (백수민 types/coordinate.ts) */
export interface OutfitRecommendation {
  top: string;
  bottom: string;
  outer: string;
  shoes: string;
  accessories: string;
  reason: string;
}

/** POST /api/coordinate 성공 응답 */
export interface CoordiResultData {
  id: string;
  recommendation: OutfitRecommendation;
  imageUrl: string | null;
}

/** DB·AI에서 온 추천 객체를 빈 칸 없는 문자열 6개로 정리 */
export function normalizeRecommendation(rec: unknown): OutfitRecommendation {
  const r = (rec && typeof rec === 'object' ? rec : {}) as Record<string, unknown>;
  const s = (x: unknown) => (typeof x === 'string' ? x.trim() : '');
  return {
    top: s(r.top),
    bottom: s(r.bottom),
    outer: s(r.outer),
    shoes: s(r.shoes),
    accessories: s(r.accessories),
    reason: s(r.reason),
  };
}
